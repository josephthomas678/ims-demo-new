import { Component, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-customer-sales-graph',
  templateUrl: './customer-sales-graph.component.html',
  styleUrls: ['./customer-sales-graph.component.css']
})
export class CustomerSalesGraphComponent {

    @Input() customerSales: any; // Replace with proper type
    @Input() salesData: any; // Replace with proper type, e.g., [string, number, number][]
    @Input() store: any; // Replace with proper type
    @Input() selectedPeriod: any; // e.g., 'day', 'month', 'year
    revenueChart: any;
    userName:any;
      constructor() {

        this.userName = atob(atob(atob(localStorage.getItem('userName') || '{}')));
      }
    
      ngOnChanges(changes: SimpleChanges): void {
        if (changes['salesData'] || changes['store'] || changes['selectedPeriod']) {
          this.updateSalesPerformance();
        }
      }
    
      updateSalesPerformance() {
        const isDark = this.store?.theme === 'dark' || this.store?.isDarkMode ? true : false;
        const isRtl = this.store?.rtlClass === 'rtl' ? true : false;
    
        let salesLabels: string[] = [];
        let salesArray: number[] = [];
        // let gpArray: number[] = [];
    
        if (this.salesData?.length > 0) {
          salesLabels = this.salesData.map((item: [string, number, number]) => {
            if (this.selectedPeriod === 'day') {
              return item[0]; // Use date from data
            } else if (this.selectedPeriod === 'month') {
              const date = new Date(item[0]); // Assume item[0] is a date string
              return date.toLocaleString('default', { month: 'short' }); // e.g., 'Jan'
            } else if (this.selectedPeriod === 'year') {
              const date = new Date(item[0]); // Assume item[0] is a date string
              return date.getFullYear().toString();
            }
            return item[0]; // Fallback
          });
    
          salesArray = this.salesData.map((item: [string, number, number]) =>
            Number(item[1].toFixed(2))
          );
          // gpArray = this.salesData.map((item: [string, number, number]) =>
          //   Number(item[2].toFixed(2))
          // );
        } else {
          salesLabels = Array(12).fill('Nil');
          salesArray = Array(12).fill(0);
          // gpArray = Array(12).fill(0);
        }
    
        this.revenueChart = {
          chart: {
            height: 325,
            type: 'area',
            fontFamily: 'Nunito, sans-serif',
            zoom: {
              enabled: false
            },
            toolbar: {
              show: false
            }
          },
          dataLabels: {
            enabled: false
          },
          stroke: {
            show: true,
            curve: 'smooth',
            width: 2,
            lineCap: 'square'
          },
          dropShadow: {
            enabled: true,
            opacity: 0.2,
            blur: 10,
            left: -7,
            top: 22
          },
          colors: isDark ? ['#2196f3', '#e7515a'] : ['#1b55e2', '#e7515a'],
          markers: {
            discrete: [
              {
                seriesIndex: 0,
                dataPointIndex: 6,
                fillColor: '#1b55e2',
                strokeColor: 'transparent',
                size: 7
              },
              {
                seriesIndex: 1,
                dataPointIndex: 5,
                fillColor: '#e7515a',
                strokeColor: 'transparent',
                size: 7
              }
            ]
          },
          labels: salesLabels,
          xaxis: {
            axisBorder: {
              show: false
            },
            axisTicks: {
              show: false
            },
            crosshairs: {
              show: true
            },
            labels: {
              offsetX: isRtl ? 2 : 0,
              offsetY: 5,
              style: {
                fontSize: '12px',
                cssClass: 'apexcharts-xaxis-title'
              }
            }
          },
          yaxis: {
            tickAmount: 7,
            labels: {
              formatter: (value: number) => {
                return 'AED ' + value;
              },
              offsetX: isRtl ? -30 : -10,
              offsetY: 0,
              style: {
                fontSize: '12px',
                cssClass: 'apexcharts-yaxis-title'
              }
            },
            opposite: isRtl ? true : false
          },
          grid: {
            borderColor: isDark ? '#191e3a' : '#e0e6ed',
            strokeDashArray: 5,
            xaxis: {
              lines: {
                show: true
              }
            },
            yaxis: {
              lines: {
                show: false
              }
            },
            padding: {
              top: 0,
              right: 0,
              bottom: 0,
              left: 0
            }
          },
          legend: {
            position: 'top',
            horizontalAlign: 'right',
            fontSize: '16px',
            markers: {
              width: 10,
              height: 10,
              offsetX: -2
            },
            itemMargin: {
              horizontal: 10,
              vertical: 5
            }
          },
          tooltip: {
            marker: {
              show: true
            },
            x: {
              show: false
            }
          },
          fill: {
            type: 'gradient',
            gradient: {
              shadeIntensity: 1,
              inverseColors: !1,
              opacityFrom: isDark ? 0.19 : 0.28,
              opacityTo: 0.05,
              stops: isDark ? [100, 100] : [45, 100]
            }
          },
          series: [
            {
              name: 'Sales',
              data: salesArray
            }
            // {
            //   name: 'Gross Profit',
            //   data: gpArray
            // }
          ]
        };
      }
}
