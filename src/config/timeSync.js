const ntpClient = require('ntp-client');
const cron = require('node-cron');

class TimeSynchronizer {
  constructor() {
    this.ntpServers = [
      'pool.ntp.org',
      'time.google.com',
      'time.windows.com'
    ];
    this.currentTimeOffset = 0;
    this.lastSyncTime = null;
    this.isSyncing = false;
    this.timeSource = 'system';
    this.accuracy = 'low';
  }

  async init() {
    console.log('⏰ Initializing time synchronization...');
    await this.syncWithNetwork();
    
    // Sync every hour
    cron.schedule('0 * * * *', () => this.syncWithNetwork());
    
    // Fallback every 6 hours
    setInterval(() => this.syncWithNetwork(), 6 * 60 * 60 * 1000);
  }

  async syncWithNetwork() {
    if (this.isSyncing) return;
    
    this.isSyncing = true;

    for (const server of this.ntpServers) {
      try {
        const ntpTime = await this.getNTPTime(server);
        if (ntpTime) {
          const systemTime = Date.now();
          this.currentTimeOffset = ntpTime - systemTime;
          this.lastSyncTime = new Date();
          this.timeSource = 'ntp';
          this.accuracy = Math.abs(this.currentTimeOffset) < 100 ? 'high' : 'medium';
          
          console.log(`✅ Time synced with ${server} (offset: ${this.currentTimeOffset}ms)`);
          this.isSyncing = false;
          return;
        }
      } catch (error) {
        console.warn(`⚠️ Failed to sync with ${server}`);
      }
    }

    console.warn('⚠️ Using system time');
    this.timeSource = 'system';
    this.accuracy = 'low';
    this.isSyncing = false;
  }

  getNTPTime(server) {
    return new Promise((resolve, reject) => {
      ntpClient.getNetworkTime(server, 123, (err, date) => {
        if (err) reject(err);
        else resolve(date.getTime());
      });
    });
  }

  getCurrentTime() {
    return new Date(Date.now() + this.currentTimeOffset);
  }

  getCurrentDate() {
    return this.getCurrentTime().toISOString().split('T')[0];
  }

  getCurrentISOString() {
    return this.getCurrentTime().toISOString();
  }

  getSyncStatus() {
    return {
      timeSource: this.timeSource,
      accuracy: this.accuracy,
      lastSync: this.lastSyncTime,
      offset: this.currentTimeOffset
    };
  }

  getAcademicTerm() {
    const date = this.getCurrentTime();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    if (month >= 1 && month <= 4) {
      return { term: 'Term 1', year };
    } else if (month >= 5 && month <= 8) {
      return { term: 'Term 2', year };
    } else {
      return { term: 'Term 3', year };
    }
  }

  getAcademicYear() {
    const date = this.getCurrentTime();
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    
    if (month >= 9) {
      return `${year}-${year + 1}`;
    } else {
      return `${year - 1}-${year}`;
    }
  }
}

module.exports = new TimeSynchronizer();
