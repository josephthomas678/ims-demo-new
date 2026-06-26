import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'lastYearMonths'
})
export class LastYearMonthsPipe implements PipeTransform {

  transform(value: any): string[] {
    const currentDate = new Date();
    const months: string[] = [];

    for (let i = 0; i < 13; i++) {
      // Get the date for the i-th month back
      const previousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);

      // Get the three-letter abbreviation of the month and the short year (last 2 digits)
      const month = previousMonth.toLocaleString('default', { month: 'short' }); // Month abbreviation
      const year = previousMonth.getFullYear().toString().slice(-2); // Short year (last 2 digits)

      months.push(`${month} ${year}`);
    }

    // Reverse the array so the most recent month comes first
    return months.reverse();
  }

}
