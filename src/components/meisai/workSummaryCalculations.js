/* 合計勤務日数を計算する。*/
function calculateTotalWorkDays(meisaiList) {
  let totalWorkDays = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].workType.startsWith("full")) {
      totalWorkDays = totalWorkDays + 1;
    }
    if (meisaiList[i].workType.startsWith("half")) {
      totalWorkDays = totalWorkDays + 0.5;
    }
    //欠勤の時は加算しない
  }
  return totalWorkDays;
}

/* 合計夜勤日数を計算する。*/
function calculateTotalNightShiftDays(meisaiList) {
  let totalNightShiftDays = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].workType.includes("Night")) {
      totalNightShiftDays++;
    }
  }
  return totalNightShiftDays;
}

/* 合計労働時間を計算する。*/
function calculateTotalActualWorkingHours(meisaiList) {
  console.log(meisaiList)
  let totalActualWorkingHours = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].actualWorkingHours !== "") {
      totalActualWorkingHours =
        totalActualWorkingHours + meisaiList[i].actualWorkingHours;
    }
  }
  return totalActualWorkingHours;
}

/* 合計残業時間を計算する。*/
function calculateTotalOvertimeHours(meisaiList) {
  let totalOvertimeHours = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].overtimeHours !== "") {
      totalOvertimeHours = totalOvertimeHours + meisaiList[i].overtimeHours;
    }
  }
  return totalOvertimeHours;
}

/* 合計深夜手当時間を計算する */
function calculateTotalNightAllowanceHours(meisaiList) {
  let totalNightAllowanceHours = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].nightAllowanceHours !== "") {
      totalNightAllowanceHours =
        totalNightAllowanceHours + meisaiList[i].nightAllowanceHours;
    }
  }
  return totalNightAllowanceHours;
}

/* 合計の深夜手当時間にかかる残業を計算する。*/
function calculateTotalNightOvertimeHours(meisaiList) {
  let totalNightOvertimeHours = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].nightOvertimeHours !== "") {
      totalNightOvertimeHours =
        totalNightOvertimeHours + meisaiList[i].nightOvertimeHours;
    }
  }
  return totalNightOvertimeHours;
}

/* 合計当直回数を計算する。*/
function calculateTotalOnCallCount(meisaiList) {
  let totalOnCallCount = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].workType.includes("OnCall")) {
      totalOnCallCount++;
    }
  }
  return totalOnCallCount;
}

/* 法定休日の合計残業時間を計算する。*/
function calculateTotalOvertimeOnLegalHolidays(meisaiList) {
  let totalOvertimeOnLegalHolidays = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].week == "(日)") {
      totalOvertimeOnLegalHolidays =
        totalOvertimeOnLegalHolidays + meisaiList[i].overtimeHours;
    }
  }
  return totalOvertimeOnLegalHolidays;
}

/* 有給の合計時間を計算する。*/
function calculateTotalPaidTime(meisaiList) {
  
  let totalPaidTime = 0;
  for (let i = 0; i < meisaiList.length; i++) {
    if (meisaiList[i].paidTime !== "") {
      totalPaidTime = totalPaidTime + meisaiList[i].paidTime;
    }
  }
  return totalPaidTime;
}

export {
  calculateTotalWorkDays,
  calculateTotalNightShiftDays,
  calculateTotalActualWorkingHours,
  calculateTotalOvertimeHours,
  calculateTotalNightAllowanceHours,
  calculateTotalNightOvertimeHours,
  calculateTotalOnCallCount,
  calculateTotalOvertimeOnLegalHolidays,
  calculateTotalPaidTime
};
