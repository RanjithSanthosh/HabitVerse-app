import moment from "moment-timezone";

export const TIMEZONE = "Asia/Kolkata"; // IST

export function getCurrentTime() {
  return moment().tz(TIMEZONE);
}

export function getCurrentDateStr() {
  return getCurrentTime().format("YYYY-MM-DD");
}

export function getCurrentTimeStr() {
  return getCurrentTime().format("HH:mm"); // 24h format
}

export function isTimeBeforeOrEqual(time1: string, time2: string) {
  // time1 and time2 in HH:mm format
  return time1 <= time2;
}

export function isTimeAfterOrEqual(time1: string, time2: string) {
  // time1 and time2 in HH:mm format
  return time1 >= time2;
}
