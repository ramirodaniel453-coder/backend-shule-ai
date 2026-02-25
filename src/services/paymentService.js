const Payment = require('../models/Payment');
const Fee = require('../models/Fee');

class PaymentService {
  async processMpesaPayment(amount, phone, reference) {
    // Simulate M-Pesa payment
    console.log(`Processing M-Pesa payment: ${amount} from ${phone}`);
    return {
      success: true,
      transactionId: `MPESA${Date.now()}`,
      message: 'Payment processed successfully'
    };
  }

  async verifyPayment(reference) {
    // Simulate payment verification
    return {
      verified: true,
      reference,
      timestamp: new Date()
    };
  }

  async updateFeeStatus(studentId, amount) {
    const fee = await Fee.findOne({ 
      studentId, 
      status: { $ne: 'paid' } 
    }).sort('-createdAt');

    if (fee) {
      fee.paidAmount += amount;
      await fee.save();
    }

    return fee;
  }

  async generateReceipt(payment) {
    const receipt = {
      receiptNo: `RCPT${Date.now()}`,
      date: new Date(),
      amount: payment.amount,
      student: payment.studentId,
      reference: payment.reference,
      status: 'paid'
    };
    return receipt;
  }
}

module.exports = new PaymentService();
