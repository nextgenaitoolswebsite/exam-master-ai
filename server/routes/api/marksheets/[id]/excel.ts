import { defineHandler } from "nitro";
import { send } from "h3";
import { getExcelStream } from "../../utils/marksheet-utils";

export default defineHandler(async (event) => {
  const marksheetId = getRouterParam(event, "id") as string;

  // Set headers for Excel download
  event.node.res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  event.node.res.setHeader(
    "Content-Disposition",
    `attachment; filename="marksheet-${marksheetId}.xlsx"`
  );

  // Stream the Excel file
  const stream = getExcelStream(marksheetId);
  return new Promise((resolve, reject) => {
    stream.pipe(event.node.res);
    stream.on("end", () => {
      event.node.res.end();
      resolve("Excel sent");
    });
    stream.on("error", (err) => {
      reject(err);
    });
  });
});