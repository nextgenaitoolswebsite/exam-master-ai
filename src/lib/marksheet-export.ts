import type { Examination } from '@/types';
import type { FinalMarks, QuestionRecord, SheetDetail } from '@/lib/api';

export type MarksheetData = { sheet: SheetDetail; exam: Examination; questions: QuestionRecord[]; final: FinalMarks };
const filename = (sheet: SheetDetail) => `exammaster-marksheet-${sheet.id.slice(0,8)}`;
export async function saveExcel({sheet,exam,questions,final}: MarksheetData) {
  const { Workbook } = await import('exceljs');
  const book = new Workbook();
  book.creator = 'ExamMaster AI';
  const worksheet = book.addWorksheet('Approved marksheet');
  worksheet.columns = [{width:16},{width:64},{width:15},{width:15}];
  worksheet.addRows([['EXAMMASTER AI','APPROVED MARKSHEET'],['Student',sheet.student_name],['Examination',exam.name],['Institution',exam.institution],['Subject',exam.subject],['Class',exam.class_grade],['Approved',new Date(final.approved_at).toLocaleString()],[],['Question','Question text','Maximum','Awarded']]);
  for (const q of questions) worksheet.addRow([q.question_number,q.question_text,q.max_marks,final.marks[q.id]]);
  worksheet.addRows([['','Total',final.maximum,final.total],['','Percentage',null,final.percentage/100],['','Decision',null,final.pass ? 'Pass' : 'Fail'],['','Teacher comments',final.comments]]);
  worksheet.getCell(11 + questions.length,4).numFmt = '0.00%';
  for (const row of [1,9]) {
    worksheet.getRow(row).eachCell({includeEmpty:true}, cell=>{ cell.font={bold:true,color:{argb:'FFFFFFFF'}}; cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1E3A8A'}}; });
    worksheet.getRow(row).height=22;
  }
  worksheet.getColumn(2).alignment={wrapText:true,vertical:'middle'};
  const copy = new Uint8Array(await book.xlsx.writeBuffer());
  const url = URL.createObjectURL(new Blob([copy],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const link = document.createElement('a'); link.download=`${filename(sheet)}.xlsx`; link.href=url; link.click();
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
}

export async function savePdf({sheet,exam,questions,final}: MarksheetData) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({format:'a4',compress:true});
  const canvas = document.createElement('canvas');
  canvas.width=970; canvas.height=1372;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PDF rendering is unavailable on this device.');
  const ctx = context;
  let y=0;
  let page=0;
  const color='#1e3a8a';
  const line = (value: string,x: number,py: number,size: number,weight='400',ink='#15233b') => { ctx.font=`${weight} ${size}px sans-serif`; ctx.fillStyle=ink; ctx.fillText(value,x,py); };
  const header = () => {
    ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=color; ctx.fillRect(0,0,canvas.width,126);
    line('ExamMaster AI',50,57,38,'700','#ffffff'); line('APPROVED MARKSHEET',50,97,22,'700','#dbeafe');
    y=175;
  };
  const flush = () => {
    line(`${filename(sheet)}   ·   ${page+1}`,50,1320,19,'400','#475569');
    if (page++) doc.addPage();
    doc.addImage(canvas,'PNG',0,0,210,297,undefined,'FAST');
  };
  const ensure = (space:number) => { if (y+space>1260) { flush(); header(); } };
  const text = (value: string, size=25, weight='400') => {
    ctx.font=`${weight} ${size}px sans-serif`;
    const width=870;
    for (const paragraph of value.split('\n')) {
      let row='';
      for (const word of paragraph.split(/\s+/)) {
        if (row && ctx.measureText(`${row} ${word}`).width>width) { ensure(size+14); line(row,50,y,size,weight); y+=size+12; row=''; }
        row += (row ? ' ' : '') + word;
        if (ctx.measureText(row).width>width) {
          let fragment='';
          for (const char of row) { if (fragment && ctx.measureText(fragment+char).width>width) { ensure(size+14); line(fragment,50,y,size,weight); y+=size+12; fragment=''; } fragment+=char; }
          row=fragment;
        }
      }
      ensure(size+14); line(row,50,y,size,weight); y+=size+12;
    }
  };
  header();
  text(sheet.student_name,35,'700'); text(exam.name,29,'700'); text(`${exam.institution} · ${exam.subject} · ${exam.class_grade}`); text(`Approved ${new Date(final.approved_at).toLocaleString()}`,22);
  y+=25; text(`${final.total} / ${final.maximum}  ·  ${final.percentage}%  ·  ${final.pass ? 'PASS' : 'FAIL'}`,32,'700'); y+=18;
  for(const q of questions) {
    ensure(100); text(`Q${q.question_number} — ${final.marks[q.id]} / ${q.max_marks}`,25,'700'); text(q.question_text,22); y+=15;
  }
  if (final.comments) { ensure(100); text('Teacher comments',25,'700'); text(final.comments,22); }
  flush(); doc.save(`${filename(sheet)}.pdf`);
}
