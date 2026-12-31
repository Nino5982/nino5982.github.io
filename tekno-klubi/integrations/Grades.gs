// Run setup once in a standalone Google Apps Script project owned by the teacher.
function setup() {
  const config = PropertiesService.getScriptProperties();
  const current = config.getProperty("GRADEBOOK_ID");
  if (current) {
    console.log(SpreadsheetApp.openById(current).getUrl());
    return;
  }
  const book = SpreadsheetApp.create(
    "ტექნო კლუბი — პირადი დავალებები და შეფასებები",
  );
  const students = book.getSheets()[0].setName("მოსწავლეები");
  const records = book.insertSheet("შეფასებები");
  function prepare(tab, headers, widths) {
    tab
      .getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight("bold")
      .setBackground("#101944")
      .setFontColor("#ffffff");
    tab.setFrozenRows(1);
    tab.setRowHeight(1, 40);
    widths.forEach((w, i) => tab.setColumnWidth(i + 1, w));
    tab
      .getRange(2, 1, tab.getMaxRows() - 1, headers.length)
      .setWrap(true)
      .setVerticalAlignment("middle")
      .setNumberFormat("@");
  }
  prepare(
    students,
    ["ნომერი", "სახელი ან მეტსახელი", "პირადი კოდი", "აქტიური"],
    [100, 220, 240, 110],
  );
  prepare(
    records,
    [
      "ნომერი",
      "გაკვეთილი",
      "დავალება",
      "ჩაბარების ვადა",
      "შეფასება",
      "მასწავლებლის კომენტარი",
    ],
    [110, 220, 340, 160, 180, 340],
  );
  const roster = Array.from({ length: 100 }, (_, i) => [
    "TK-" + String(i + 1).padStart(3, "0"),
    "",
    "",
  ]);
  students.getRange(2, 1, 100, 3).setValues(roster);
  students.getRange(2, 4, 100, 1).setNumberFormat("General").insertCheckboxes();
  students
    .getRange("C1")
    .setNote(
      "ჩაწერე უნიკალური კოდი, 8–50 სიმბოლო. სჯობს შემთხვევითი ასოებისა და ციფრების კომბინაცია. დიდი და პატარა ასოები განსხვავდება.",
    );
  students.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied(
        '=AND(C2<>"",OR(LEN(C2)<8,LEN(C2)>50,COUNTIF($C$2:$C,C2)>1))',
      )
      .setBackground("#ffdbdf")
      .setRanges([students.getRange("C2:C101")])
      .build(),
  ]);
  records
    .getRange("A2:A")
    .setDataValidation(
      SpreadsheetApp.newDataValidation()
        .requireValueInRange(students.getRange("A2:A101"), true)
        .setAllowInvalid(false)
        .build(),
    );
  config.setProperty("GRADEBOOK_ID", book.getId());
  console.log(book.getUrl());
}

function doPost(e) {
  function reply(data) {
    return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
      ContentService.MimeType.JSON,
    );
  }
  try {
    const token = String(e.parameter.code || "").trim();
    if (token.length < 8 || token.length > 50) return reply({ ok: false });
    const id =
      PropertiesService.getScriptProperties().getProperty("GRADEBOOK_ID");
    const book = SpreadsheetApp.openById(id);
    const roster = book
      .getSheetByName("მოსწავლეები")
      .getDataRange()
      .getValues()
      .slice(1);
    const matches = roster.filter((r) => String(r[2]).trim() === token);
    if (matches.length !== 1 || matches[0][3] !== true)
      return reply({ ok: false });
    const [student, name] = matches[0];
    if (
      !/^TK-[0-9]{3}$/.test(student) ||
      roster.filter((r) => r[0] === student).length !== 1
    )
      return reply({ ok: false });
    const records = book
      .getSheetByName("შეფასებები")
      .getDataRange()
      .getDisplayValues()
      .slice(1)
      .filter((r) => r[0] === student && r[1])
      .map((r) => r.slice(1, 6));
    return reply({
      ok: true,
      name: String(name || ""),
      records: records.reverse(),
    });
  } catch (error) {
    return reply({ ok: false, unavailable: true });
  }
}
