// 共通定数
const tenPm = 22 * 60; // 22:00 = 1320分
const fiveAm = (24 + 5) * 60; // 翌日の5:00 = 1740分
const standardWorkHours = 9; // 標準勤務時間

/* 休憩時間を引いた正味労働時間を計算する。*/
function calculateActualWorkingHours(startWorkTimeValue, endWorkTimeValue) {
  console.log(startWorkTimeValue)
  const totalWorkHours = calculateTotalWorkHours(
    startWorkTimeValue,
    endWorkTimeValue
  );
  const breakTime = calculateBreakTime(totalWorkHours); // 休憩時間を計算
  return totalWorkHours - breakTime; // 正味労働時間
}

/* 休憩時間を計算する */
function calculateBreakTime(totalWorkHours) {
  if (totalWorkHours >= 8) {
    return 1; // 8時間以上なら1時間休憩
  } else if (totalWorkHours >= 6) {
    return 0.75; // 6時間以上なら45分休憩
  }
  return 0; // 6時間未満は休憩なし
}

/* 休憩時間を引かない労働時間を算出する。*/
function calculateTotalWorkHours(startWorkTimeValue, endWorkTimeValue) {
  if (!startWorkTimeValue || !endWorkTimeValue) {
    return 0;// 勤務開始時刻または終了時刻が0の場合は労働時間0を返す
  } 
  return endWorkTimeValue - startWorkTimeValue >= 0
    ? (endWorkTimeValue - startWorkTimeValue) / 60
    : 0; // 勤務終了が開始より前の場合も0
}

/* 勤務が深夜手当時間に該当するかチェックする */
function isNightAllowanceApplicable(startWorkTimeValue, endWorkTimeValue) {
  return !(startWorkTimeValue < tenPm && endWorkTimeValue < tenPm); // 22時前に終了しているかを判定
}

/* 深夜手当時間を計算する */
function calculateNightAllowanceHours(startWorkTimeValue, endWorkTimeValue) {
  if (!isNightAllowanceApplicable(startWorkTimeValue, endWorkTimeValue)) return 0;  // 深夜勤務なし
  const nightAllowanceStart = Math.max(startWorkTimeValue, tenPm);  // 深夜手当の開始時刻
  const nightAllowanceEnd = Math.min(endWorkTimeValue, fiveAm);  // 深夜手当の終了時刻
  const nightAllowanceHours = (nightAllowanceEnd - nightAllowanceStart) / 60;  // 深夜手当の時間
  const actualWorkingHours = calculateActualWorkingHours(startWorkTimeValue, endWorkTimeValue);  // 実労働時間
  return Math.min(nightAllowanceHours, actualWorkingHours);  // 実労働時間を超えないように制限
}
/* 残業時間を算出する。 */
function calculateOvertimeHours(totalWorkHours) {
  return Math.max(totalWorkHours - standardWorkHours, 0); // 残業時間
}

/* 深夜残業時間を算出する */
function calculateNightOvertimeHours(endWorkTimeValue, totalWorkHours) {
  const overtimeHours = calculateOvertimeHours(totalWorkHours);  // 残業時間
  if (overtimeHours <= 0 || endWorkTimeValue <= tenPm) return 0;  // 残業または深夜勤務がなければ0
  const overtimeStartTime = endWorkTimeValue - (overtimeHours * 60);  // 残業開始時刻
  const nightOvertimeStart = Math.max(tenPm, overtimeStartTime);  // 深夜残業の開始時刻
  const nightOvertimeEnd = Math.min(endWorkTimeValue, fiveAm);  // 深夜残業の終了時刻

  if (nightOvertimeEnd <= nightOvertimeStart) return 0;  // 深夜残業が発生していない
  return (nightOvertimeEnd - nightOvertimeStart) / 60;  // 深夜残業時間を計算
}

export const fullWork = {
  calculateActualWorkingHours,
  calculateBreakTime,
  calculateTotalWorkHours,
  calculateOvertimeHours,
  calculateNightAllowanceHours,
  calculateNightOvertimeHours
};
