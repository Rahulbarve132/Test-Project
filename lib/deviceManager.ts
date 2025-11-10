import { getDb } from './mongodb';
import { v4 as uuidv4 } from 'uuid';
import UAParser from 'ua-parser-js';
import { Device, DeviceCheckResult } from '../app/types/device';

export class DeviceManager {
  private MAX_DEVICES: number;

  constructor() {
    this.MAX_DEVICES = parseInt(process.env.MAX_DEVICES || '3');
  }

  async getDevices(userId: string): Promise<Device[]> {
    const db = await getDb();
    
    const devices = await db.collection<Device>('devices')
      .find({ userId, active: true })
      .sort({ lastActive: -1 })
      .toArray();
    
    return devices;
  }

  async checkDeviceLimit(userId: string): Promise<DeviceCheckResult> {
    const devices = await this.getDevices(userId);
    return {
      canLogin: devices.length < this.MAX_DEVICES,
      currentCount: devices.length,
      maxDevices: this.MAX_DEVICES,
      devices,
    };
  }

  async registerDevice(
    userId: string, 
    userAgent: string, 
    ip: string
  ): Promise<string> {
    const parser = new UAParser(userAgent);
    const result = parser.getResult();
    
    const deviceId = uuidv4();
    const deviceInfo: Device = {
      deviceId,
      userId,
      browser: result.browser.name || 'Unknown',
      os: result.os.name || 'Unknown',
      deviceType: result.device.type || 'desktop',
      ip,
      lastActive: new Date(),
      active: true,
      createdAt: new Date(),
    };

    const db = await getDb();
    await db.collection('devices').insertOne(deviceInfo);
    
    return deviceId;
  }

  async forceLogoutDevice(userId: string, deviceId: string): Promise<void> {
    const db = await getDb();
    
    await db.collection('devices').updateOne(
      { userId, deviceId },
      { 
        $set: { 
          active: false,
          forcedLogout: true,
          logoutTime: new Date(),
        } 
      }
    );
  }

  async updateDeviceActivity(deviceId: string): Promise<void> {
    const db = await getDb();
    
    await db.collection('devices').updateOne(
      { deviceId },
      { $set: { lastActive: new Date() } }
    );
  }

  async checkIfForcedLogout(deviceId: string): Promise<boolean> {
    const db = await getDb();
    
    const device = await db.collection<Device>('devices').findOne({ deviceId });
    
    return !!(device && device.forcedLogout);
  }

  async logoutDevice(deviceId: string): Promise<void> {
    const db = await getDb();
    
    await db.collection('devices').updateOne(
      { deviceId },
      { 
        $set: { 
          active: false,
          logoutTime: new Date(),
        } 
      }
    );
  }
}
