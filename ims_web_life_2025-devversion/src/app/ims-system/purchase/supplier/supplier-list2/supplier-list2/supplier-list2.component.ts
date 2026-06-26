import { Component } from '@angular/core';

@Component({
  selector: 'app-supplier-list2',
  templateUrl: './supplier-list2.component.html',
  styleUrls: ['./supplier-list2.component.css']
})
export class SupplierList2Component {
  constructor() {}
  search = '';
  cols = [
      { field: 'id', title: 'Id' },
      { field: 'firstName', title: 'Supplier Name' },
      { field: 'phone', title: 'Contact Number' },
      { field: 'company', title: 'Company Name' },
      { field: 'email', title: 'Email' },
      { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  rows = [
      {
          id: 1,
          firstName: 'Caroline',
          email: 'carolinejensen@zidant.com',
          phone: '+1 (821) 447-3782',
          company: 'POLARAX',
      },
      {
          id: 2,
          firstName: 'Celeste',
          email: 'celestegrant@polarax.com',
          phone: '+1 (838) 515-3408',
          company: 'MANGLO',
      },
      {
          id: 3,
          firstName: 'Tillman',
          email: 'tillmanforbes@manglo.com',
          phone: '+1 (969) 496-2892',
          company: 'APPLIDECK',
      },
      {
          id: 4,
          firstName: 'Daisy',
          email: 'daisywhitley@applideck.com',
          phone: '+1 (861) 564-2877',
          company: 'VOLAX',
      },
      {
          id: 5,
          firstName: 'Weber',
          email: 'weberbowman@volax.com',
          phone: '+1 (962) 466-3483',
          company: 'ORBAXTER',
      },
      {
          id: 6,
          firstName: 'Buckley',
          email: 'buckleytownsend@orbaxter.com',
          phone: '+1 (884) 595-2643',
          company: 'OPPORTECH',
      },
      {
          id: 7,
          firstName: 'Latoya',
          email: 'latoyabradshaw@opportech.com',
          phone: '+1 (906) 474-3155',
          company: 'GORGANIC',
      },
      {
          id: 8,
          firstName: 'Kate',
          email: 'katelindsay@gorganic.com',
          phone: '+1 (930) 546-2952',
          company: 'AVIT',
      },
      {
          id: 9,
          firstName: 'Marva',
          email: 'marvasandoval@avit.com',
          phone: '+1 (927) 566-3600',
          company: 'QUILCH',
      },
      {
          id: 10,
          firstName: 'Decker',
          email: 'deckerrussell@quilch.com',
          phone: '+1 (846) 535-3283',
          company: 'MEMORA',
      },
      {
          id: 11,
          firstName: 'Odom',
          email: 'odommills@memora.com',
          phone: '+1 (995) 525-3402',
          company: 'ZORROMOP',
      },
      {
          id: 12,
          firstName: 'Sellers',
          email: 'sellerswalters@zorromop.com',
          phone: '+1 (830) 430-3157',
          company: 'ORBOID',
      },
  ];

  jsonData = this.rows;

  ngOnInit() {
      this.jsonData = this.rows.map((obj: any) => {
          const newObj: any = {};
          this.cols.forEach((col) => {
              newObj[col.field] = obj[col.field];
          });
          return newObj;
      });
  }

  exportTable(type: string) {
      let columns: any = this.cols.map((d: { field: any }) => {
          return d.field;
      });

      let records = this.rows;
      let filename = 'table';

      let newVariable: any;
      newVariable = window.navigator;

      if (type == 'csv') {
          let coldelimiter = ';';
          let linedelimiter = '\n';
          let result = columns
              .map((d: any) => {
                  return this.capitalize(d);
              })
              .join(coldelimiter);
          result += linedelimiter;
          records.map((item: { [x: string]: any }) => {
              columns.map((d: any, index: number) => {
                  if (index > 0) {
                      result += coldelimiter;
                  }
                  let val = item[d] ? item[d] : '';
                  result += val;
              });
              result += linedelimiter;
          });

          if (result == null) return;
          if (!result.match(/^data:text\/csv/i) && !newVariable.msSaveOrOpenBlob) {
              var data = 'data:application/csv;charset=utf-8,' + encodeURIComponent(result);
              var link = document.createElement('a');
              link.setAttribute('href', data);
              link.setAttribute('download', filename + '.csv');
              link.click();
          } else {
              var blob = new Blob([result]);
              if (newVariable.msSaveOrOpenBlob) {
                  newVariable.msSaveBlob(blob, filename + '.csv');
              }
          }
      } else if (type == 'print') {
          var rowhtml = '<p>' + filename + '</p>';
          rowhtml +=
              '<table style="width: 100%; " cellpadding="0" cellcpacing="0"><thead><tr style="color: #515365; background: #eff5ff; -webkit-print-color-adjust: exact; print-color-adjust: exact; "> ';
          columns.map((d: any) => {
              rowhtml += '<th>' + this.capitalize(d) + '</th>';
          });
          rowhtml += '</tr></thead>';
          rowhtml += '<tbody>';

          records.map((item: { [x: string]: any }) => {
              rowhtml += '<tr>';
              columns.map((d: any) => {
                  let val = item[d] ? item[d] : '';
                  rowhtml += '<td>' + val + '</td>';
              });
              rowhtml += '</tr>';
          });
          rowhtml +=
              '<style>body {font-family:Arial; color:#495057;}p{text-align:center;font-size:18px;font-weight:bold;margin:15px;}table{ border-collapse: collapse; border-spacing: 0; }th,td{font-size:12px;text-align:left;padding: 4px;}th{padding:8px 4px;}tr:nth-child(2n-1){background:#f7f7f7; }</style>';
          rowhtml += '</tbody></table>';
          var winPrint: any = window.open('', '', 'left=0,top=0,width=1000,height=600,toolbar=0,scrollbars=0,status=0');
          winPrint.document.write('<title>Print</title>' + rowhtml);
          winPrint.document.close();
          winPrint.focus();
          winPrint.print();
          // winPrint.close();
      } else if (type == 'txt') {
          let coldelimiter = ',';
          let linedelimiter = '\n';
          let result = columns
              .map((d: any) => {
                  return this.capitalize(d);
              })
              .join(coldelimiter);
          result += linedelimiter;
          records.map((item: { [x: string]: any }) => {
              columns.map((d: any, index: number) => {
                  if (index > 0) {
                      result += coldelimiter;
                  }
                  let val = item[d] ? item[d] : '';
                  result += val;
              });
              result += linedelimiter;
          });

          if (result == null) return;
          if (!result.match(/^data:text\/txt/i) && !newVariable.msSaveOrOpenBlob) {
              var data = 'data:application/txt;charset=utf-8,' + encodeURIComponent(result);
              var link = document.createElement('a');
              link.setAttribute('href', data);
              link.setAttribute('download', filename + '.txt');
              link.click();
          } else {
              var blob = new Blob([result]);
              if (newVariable.msSaveOrOpenBlob) {
                  newVariable.msSaveBlob(blob, filename + '.txt');
              }
          }
      }
  }

  excelColumns() {
      return {
          Id: 'id',
          FirstName: 'firstName',
          LastName: 'lastName',
          Company: 'company',
          Age: 'age',
          'Start Date': 'dob',
          Email: 'email',
          'Phone No.': 'phone',
      };
  }

  excelItems() {
      return this.rows;
  }

  capitalize(text: string) {
      return text
          .replace('_', ' ')
          .replace('-', ' ')
          .toLowerCase()
          .split(' ')
          .map((s: string) => s.charAt(0).toUpperCase() + s.substring(1))
          .join(' ');
  }

  formatDate(date: any) {
      if (date) {
          const dt = new Date(date);
          const month = dt.getMonth() + 1 < 10 ? '0' + (dt.getMonth() + 1) : dt.getMonth() + 1;
          const day = dt.getDate() < 10 ? '0' + dt.getDate() : dt.getDate();
          return day + '/' + month + '/' + dt.getFullYear();
      }
      return '';
  }
}

