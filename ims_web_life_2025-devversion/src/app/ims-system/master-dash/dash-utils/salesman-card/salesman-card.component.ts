import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-salesman-card',
  templateUrl: './salesman-card.component.html',
  styleUrls: ['./salesman-card.component.css']
})
export class SalesmanCardComponent implements OnChanges {
  @Input() companyStock: any; // Replace 'any' with proper type
  @Input() selectedBranchDetails: any; // Replace 'any' with proper type
  @Input() dashDataSet1: any; // Replace 'any' with proper type
  @Input() store: any; // Replace 'any' with proper type
  salesPerformance: any;

  constructor() {}

  // Process salesman data and update salesPerformance
  private updateSalesPerformance() {
    const isDark = this.store.theme === 'dark' || this.store.isDarkMode ? true : false;
    const isRtl = this.store.rtlClass === 'rtl' ? true : false;
    const salesmanData = this.dashDataSet1 || [];
    let salesMan: string[] = [];
    let salesManSales: number[] = [];
    let salesManSalesGp: number[] = [];

    if (salesmanData.length > 0) {
      for (let i = 0; i < salesmanData.length; i++) {
        const sales = Number(salesmanData[i][2]) || 0;
        const gp = Number(salesmanData[i][3]) || 0;
        const gpPercentage = sales !== 0 ? ((gp / sales) * 100).toFixed(2) : '0.00';
        salesMan.push(`${salesmanData[i][1]}\n(GP: ${gpPercentage}%)`);
        salesManSales.push(Number(sales.toFixed(2)));
        salesManSalesGp.push(Number(gp.toFixed(2)));
      }
    } else {
      salesMan = ['Nil', 'Nil', 'Nil'];
      salesManSales = [0, 0, 0];
      salesManSalesGp = [0, 0, 0];
    }

    this.salesPerformance = {
      series: [
        {
          name: 'Total Sales',
          data: salesManSales
        },
        {
          name: 'Gross Profit',
          data: salesManSalesGp
        }
      ],
      chart: {
        height: 300,
        type: 'bar',
        zoom: {
          enabled: false
        },
        toolbar: {
          show: false
        }
      },
      colors: ['#00e396', '#feb019'],
      dataLabels: {
        enabled: false
      },
      stroke: {
        show: true,
        width: 2,
        colors: ['transparent']
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '55%',
          endingShape: 'rounded'
        }
      },
      grid: {
        borderColor: isDark ? '#191e3a' : '#e0e6ed'
      },
      xaxis: {
        categories: salesMan,
        axisBorder: {
          color: isDark ? '#191e3a' : '#e0e6ed'
        }
      },
      yaxis: {
        opposite: isRtl ? true : false,
        labels: {
          offsetX: isRtl ? -10 : 0
        }
      },
      tooltip: {
        theme: isDark ? 'dark' : 'light',
        y: {
          formatter: function (val: any) {
            return val.toString();
          }
        }
      }
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dashDataSet1'] || changes['store']) {
      this.updateSalesPerformance();
    }
  }
}