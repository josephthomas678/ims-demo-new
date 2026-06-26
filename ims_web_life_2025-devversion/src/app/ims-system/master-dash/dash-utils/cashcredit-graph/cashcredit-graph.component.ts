import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-cashcredit-graph',
  templateUrl: './cashcredit-graph.component.html',
  styleUrls: ['./cashcredit-graph.component.css']
})

export class CashcreditGraphComponent implements OnChanges {
  @Input() companyStock: any;
  @Input() dashDataSet1: any;
  @Input() store: any;
  salesByCategory: any;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashDataSet1'] || changes['companyStock'] || changes['store']) {
      this.updateSalesByCategory();
    }
  }

  // private updateSalesByCategory() {
  //   const isDark = this.store?.theme === 'dark' || this.store?.isDarkMode ? true : false;
  //   const isRtl = this.store?.rtlClass === 'rtl' ? true : false;
  //   console.log(this.dashDataSet1, this.companyStock?.todaysSales);
  //   const creditSales = this.companyStock?.todaysSales && this.dashDataSet1
  //     ? Number((this.companyStock.todaysSales - this.dashDataSet1).toFixed(2))
  //     : 0;
  //   const cashSales = this.dashDataSet1
  //     ? Number(this.dashDataSet1.toFixed(2))
  //     : 0;
  //   this.salesByCategory = {
  //     chart: {
  //       height: 300,
  //       type: 'pie',
  //       zoom: {
  //         enabled: false
  //       },
  //       toolbar: {
  //         show: false
  //       }
  //     },
  //     labels: ['Credit Sale', 'Cash Sale'],
  //     colors: ['#e2a03f', '#00ab55'],
  //     responsive: [
  //       {
  //         breakpoint: 480,
  //         options: {
  //           chart: {
  //             width: 200
  //           }
  //         }
  //       }
  //     ],
  //     stroke: {
  //       show: false
  //     },
  //     legend: {
  //       position: 'bottom'
  //     },
  //     series: [creditSales, cashSales]
  //   };
  // }

  private updateSalesByCategory() {
    const isDark = this.store?.theme === 'dark' || this.store?.isDarkMode ? true : false;
    const isRtl = this.store?.rtlClass === 'rtl' ? true : false;
    const creditSales = this.companyStock?.todaysSales && this.dashDataSet1
      ? Number((this.companyStock.todaysSales - this.dashDataSet1).toFixed(2))
      : 0;
    const cashSales = this.dashDataSet1
      ? Number(this.dashDataSet1.toFixed(2))
      : 0;
    this.salesByCategory = {
      chart: {
        height: 300,
        type: 'donut',
        toolbar: {
          show: false
        }
      },
      labels: ['Credit Sale', 'Cash Sale'],
      colors: ['#e2a03f', '#00ab55'],
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }
      ],
      stroke: {
        show: false
      },
      legend: {
        position: 'bottom'
      },
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            labels: {
              show: true,
              total: {
                show: true,
                label: 'Total',
                formatter: () => (creditSales + cashSales).toFixed(2)
              }
            }
          }
        }
      },
      series: [creditSales, cashSales]
    };
  }
}