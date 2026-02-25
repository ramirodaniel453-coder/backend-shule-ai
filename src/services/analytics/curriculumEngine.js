class CurriculumEngine {
  constructor(system = '844') {
    this.system = system;
  }

  calculateGrade(score) {
    if (this.system === '844') {
      if (score >= 80) return { grade: 'A', points: 12 };
      if (score >= 75) return { grade: 'A-', points: 11 };
      if (score >= 70) return { grade: 'B+', points: 10 };
      if (score >= 65) return { grade: 'B', points: 9 };
      if (score >= 60) return { grade: 'B-', points: 8 };
      if (score >= 55) return { grade: 'C+', points: 7 };
      if (score >= 50) return { grade: 'C', points: 6 };
      if (score >= 45) return { grade: 'C-', points: 5 };
      if (score >= 40) return { grade: 'D+', points: 4 };
      return { grade: 'E', points: 0 };
    }
    
    // Default
    return { grade: score >= 50 ? 'PASS' : 'FAIL', points: score };
  }

  calculateMeanGrade(subjects) {
    const totalPoints = subjects.reduce((sum, s) => sum + s.points, 0);
    const meanPoints = totalPoints / subjects.length;
    return {
      meanPoints: meanPoints.toFixed(2),
      meanGrade: this.getMeanGrade(meanPoints)
    };
  }

  getMeanGrade(points) {
    if (points >= 12) return 'A';
    if (points >= 11) return 'A-';
    if (points >= 10) return 'B+';
    if (points >= 9) return 'B';
    if (points >= 8) return 'B-';
    if (points >= 7) return 'C+';
    if (points >= 6) return 'C';
    if (points >= 5) return 'C-';
    if (points >= 4) return 'D+';
    return 'E';
  }
}

module.exports = CurriculumEngine;
