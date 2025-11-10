export interface Device {
  deviceId: string;
  userId: string;
  browser: string;
  os: string;
  deviceType: string;
  ip: string;
  lastActive: Date;
  active: boolean;
  forcedLogout?: boolean;
  logoutTime?: Date;
  createdAt: Date;
}

export interface DeviceCheckResult {
  canLogin: boolean;
  currentCount: number;
  maxDevices: number;
  devices: Device[];
}