/* 表示月のフォーマットを"YYYY年MM"月の形式に変換する。*/
function changeDispFormatOFMonth (targetMonth){
    return targetMonth.format("YYYY年MM月");
};

/* 表紙月の日数を取得　ex)2024年5月30なら30を返す。*/
function getDayInTheMonth (targetMonth)  {
    const dayInTheMonth = targetMonth.endOf("month").date();
    return dayInTheMonth;
};

/* 表示月の最初の日の曜日を取得。*/
function getDayOfWeekOfFirstDay  (targetMonth)  {
    // 表示月の1日の曜日（0~6の数値で取得）(ex:月曜日であれば1を取得)
    const dayOfWeekOfFirstDay  = targetMonth.startOf("month").day();
    return dayOfWeekOfFirstDay ;
};

/* カレンダーのオブジェクトを作成。ex)2024年6月なら30日分のオブジェクト。*/
function makeCalendarObjectArray  (formattedMonth, dayInTheMonth, dayOfWeekOfFirstDay) {
    let calendarArray = [];
    const japanWeek = ["(日)", "(月)", "(火)", "(水)", "(木)", "(金)", "(土)"];
    for (let i = 1; i <= dayInTheMonth; i++) {
      let calendar = {};
      calendar.date = formattedMonth;
      calendar.day = i;
      calendar.week = japanWeek[dayOfWeekOfFirstDay];
      //土曜日の場合はisSaturdayをtrueにする。
      //日曜日の場合はisSundayをtrueにする。
      if (calendar.week == "(土)") {
        calendar.isSunday = false;
        calendar.isSaturday = true;
      } else if (calendar.week == "(日)") {
        calendar.isSaturday = false;
        calendar.isSunday = true;
      } else {
        calendar.isSaturday = false;
        calendar.isSunday = false;
      }
      calendar.workType = "";
      calendar.startWorkTime = "";
      calendar.endWorkTime = "";
      calendar.actualWorkingHours = "";
      calendar.nightAllowanceHours = "";
      calendar.breakTime = "";
      calendar.overtimeHours = "";
      calendar.nightOvertimeHours = "";
      calendar.reason = "";
      calendar.paidTime = "";
      calendarArray.push({ ...calendar });
      if (dayOfWeekOfFirstDay == 6) {
        dayOfWeekOfFirstDay = 0;
      } else {
        dayOfWeekOfFirstDay = dayOfWeekOfFirstDay + 1;
      }
    }
    //受け取った方で必要ならconsole.logを出す。
    return calendarArray;
 };

export { changeDispFormatOFMonth, getDayInTheMonth, getDayOfWeekOfFirstDay, makeCalendarObjectArray };