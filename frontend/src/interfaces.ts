export interface MoistureStats {
  sensors: MoistureStat[];
}

export interface MoistureStat {
  sensorId: number;
  threshold: number;
  value: number;
}

export interface Setting {
  property: string;
  value: string;
}

export interface SettingsBaseObject {
  section: string;
}

export interface SettingsInputObject extends SettingsBaseObject {
  setting: Setting;
}

export interface SettingsGroup {
  section: string;
  settings: Setting[];
}

export interface ToastResponse {
  pending: string;
  success: string;
  error: string;
}

export interface PumpRunProperties {
  pumpid: number;
  time: number;
}

export interface DailyRunLog {
  logs: Array<string>;
}

export interface ApiResult {
  result: string;
  message?: string;
}
