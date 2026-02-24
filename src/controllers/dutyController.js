const DutyRoster = require('../models/DutyRoster');
const Teacher = require('../models/Teacher');
const Alert = require('../models/Alert');
const timeService = require('../services/timeService');
const { sendSMS } = require('../services/smsService');

// @desc    Generate duty roster
// @route   POST /api/duty/generate
// @access  Private/Admin
const generateRoster = async (req, res) => {
  try {
    const { startDate, endDate } = req.body;

    const teachers = await Teacher.find({ approvalStatus: 'approved' })
      .populate('user', 'name phone');

    if (teachers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No approved teachers found'
      });
    }

    const start = new Date(startDate || timeService.now());
    const end = new Date(endDate || new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000));
    
    const dutyTypes = [
      { type: 'morning', area: 'School Gate' },
      { type: 'morning', area: 'Assembly' },
      { type: 'lunch', area: 'Dining Hall' },
      { type: 'lunch', area: 'Playground' },
      { type: 'afternoon', area: 'School Compound' },
      { type: 'gate', area: 'Main Gate' }
    ];

    const rosters = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      // Skip weekends
      if (d.getDay() === 0 || d.getDay() === 6) continue;

      // Check if roster exists
      const existing = await DutyRoster.findOne({
        date: { $gte: new Date(d.setHours(0,0,0,0)) }
      });

      if (existing) continue;

      // Shuffle teachers for fair distribution
      const shuffled = [...teachers].sort(() => 0.5 - Math.random());
      
      const duties = dutyTypes.map((dutyType, index) => ({
        teacherId: shuffled[index % shuffled.length]._id,
        teacherName: shuffled[index % shuffled.length].user.name,
        type: dutyType.type,
        area: dutyType.area,
        timeSlot: getTimeSlot(dutyType.type)
      }));

      const roster = await DutyRoster.create({
        date: new Date(d),
        duties,
        createdBy: req.user.id
      });

      rosters.push(roster);

      // Notify teachers
      for (const duty of duties) {
        const teacher = teachers.find(t => t._id.toString() === duty.teacherId.toString());
        if (teacher && teacher.user.phone) {
          await sendSMS({
            to: teacher.user.phone,
            message: `Duty assigned: ${duty.type} duty at ${duty.area} on ${d.toLocaleDateString()} from ${duty.timeSlot.start} to ${duty.timeSlot.end}`
          });
        }

        await Alert.create({
          userId: teacher.user._id,
          type: 'duty',
          severity: 'info',
          title: 'Duty Assignment',
          message: `You have ${duty.type} duty at ${duty.area} on ${d.toLocaleDateString()}`
        });
      }
    }

    res.json({
      success: true,
      message: `Generated ${rosters.length} duty rosters`,
      data: rosters
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to generate roster',
      error: error.message
    });
  }
};

// @desc    Get today's duty
// @route   GET /api/duty/today
// @access  Private
const getTodayDuty = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const roster = await DutyRoster.findOne({
      date: { $gte: today, $lt: tomorrow }
    }).populate('duties.teacherId');

    if (!roster) {
      return res.json({
        success: true,
        data: {
          date: today,
          duties: [],
          message: 'No duty scheduled for today'
        }
      });
    }

    // Add check-in status
    const dutiesWithStatus = roster.duties.map(duty => ({
      ...duty.toObject(),
      isOnDuty: req.user.role === 'teacher' && 
                duty.teacherId?.user?.toString() === req.user.id,
      canCheckIn: canCheckIn(duty.timeSlot)
    }));

    res.json({
      success: true,
      data: {
        date: roster.date,
        duties: dutiesWithStatus
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get duty',
      error: error.message
    });
  }
};

// @desc    Check in for duty
// @route   POST /api/duty/check-in
// @access  Private/Teacher
const checkIn = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const roster = await DutyRoster.findOne({
      date: { $gte: today },
      'duties.teacherId': teacher._id
    });

    if (!roster) {
      return res.status(404).json({
        success: false,
        message: 'No duty found for today'
      });
    }

    const dutyIndex = roster.duties.findIndex(d => 
      d.teacherId.toString() === teacher._id.toString()
    );

    if (dutyIndex === -1) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to duty today'
      });
    }

    roster.duties[dutyIndex].checkedIn = timeService.now();
    roster.duties[dutyIndex].status = 'completed';
    
    await roster.save();

    // Update teacher's duty record
    const teacherDuty = teacher.duties.find(d => 
      new Date(d.date).toDateString() === today.toDateString()
    );
    
    if (teacherDuty) {
      teacherDuty.status = 'completed';
      teacherDuty.checkedIn = timeService.now();
      await teacher.save();
    }

    res.json({
      success: true,
      message: 'Checked in successfully',
      data: {
        checkInTime: roster.duties[dutyIndex].checkedIn
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to check in',
      error: error.message
    });
  }
};

// Helper functions
const getTimeSlot = (type) => {
  const slots = {
    morning: { start: '07:30', end: '08:30' },
    lunch: { start: '12:30', end: '14:00' },
    afternoon: { start: '15:30', end: '16:30' },
    gate: { start: '07:00', end: '08:30' }
  };
  return slots[type] || { start: '08:00', end: '16:00' };
};

const canCheckIn = (timeSlot) => {
  const now = new Date();
  const [startHour, startMin] = timeSlot.start.split(':').map(Number);
  const [endHour, endMin] = timeSlot.end.split(':').map(Number);
  
  const start = new Date();
  start.setHours(startHour, startMin, 0);
  
  const end = new Date();
  end.setHours(endHour, endMin, 0);
  
  // Allow check-in 15 minutes before to 15 minutes after
  const checkInStart = new Date(start.getTime() - 15 * 60000);
  const checkInEnd = new Date(end.getTime() + 15 * 60000);
  
  return now >= checkInStart && now <= checkInEnd;
};

module.exports = {
  generateRoster,
  getTodayDuty,
  checkIn
};
