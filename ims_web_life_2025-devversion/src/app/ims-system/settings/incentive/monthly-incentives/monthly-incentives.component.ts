import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-monthly-incentives',
  templateUrl: './monthly-incentives.component.html',
  styleUrls: ['./monthly-incentives.component.css']
})
export class MonthlyIncentivesComponent implements OnInit {

  isLoading: boolean = false;
  companyList: any[] = [];
  branchList: any[] = [];
  incTypeList: any[] = [];
  incentiveData: any = null;
  revenueMinTarget: any = 0;
  gpMinTarget: any = 0;
  isSubmit: boolean = false;

  filterParams: any = {
    companyId: '',
    branchId: '',
    incType: '',
    incYear: '',
    incMonth: ''
  }

  constructor(private router: Router,
    private service: PostAuthService,
    public appService: AppService
  ) {

  }

  ngOnInit() {
    this.getAllCompanyList();
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
      }
    });
  }

  onCompanyChange($event: any) {
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      }
    });
  }

  onBranchChange($event: any) {
    this.service.getBranchIncentiveList({ "branchId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.incTypeList = rData.data;
      }
    });
  }

  fetchIncentiveDetails() {
    this.service.getBranchIncentiveDetails(this.filterParams).subscribe((rData) => {
      if (rData.status !== "Success") return;

      this.incentiveData = rData.data;

      // Ensure numeric values
      const revenueAchieved = Number(this.incentiveData.incentiveRevnueAchived) || 0;
      const revenueTarget = Number(this.incentiveData.incentiveRevnueTarget) || 1;
      const gpAchieved = Number(this.incentiveData.incentiveGPAchived) || 0;
      const gpTarget = Number(this.incentiveData.incentiveGPTarget) || 1;

      this.incentiveData.revenuePercent = (revenueAchieved / revenueTarget) * 100;
      this.incentiveData.gpPercent = (gpAchieved / gpTarget) * 100;

      const distribution = (this.incentiveData.distribution || []).filter((item: any) => !item.incDistributionDeleteFlag);

      if (distribution.length === 0) return;

      const revDistributions = distribution.filter((item: any) => Number(item.incDistributionRevAmount) > 0);
      const gpDistributions = distribution.filter((item: any) => Number(item.incDistributionGPAmount) > 0);

      this.revenueMinTarget = Math.min(...revDistributions.map((item: any) => Number(item.incDistributionAchived)));
      this.gpMinTarget = Math.min(...gpDistributions.map((item: any) => Number(item.incDistributionAchived)));

      const closestRevItem = revDistributions
        .filter((item: any) => Number(item.incDistributionAchived) <= this.incentiveData.revenuePercent)
        .sort((a: any, b: any) => Number(b.incDistributionAchived) - Number(a.incDistributionAchived))[0];

      const closestGpItem = gpDistributions
        .filter((item: any) => Number(item.incDistributionAchived) <= this.incentiveData.gpPercent)
        .sort((a: any, b: any) => Number(b.incDistributionAchived) - Number(a.incDistributionAchived))[0];

      const revAmount = closestRevItem?.incDistributionRevAmount || 0;
      const gpAmount = closestGpItem?.incDistributionGPAmount || 0;
      this.incentiveData.collection = this.incentiveData.incentiveSaleCollection / this.incentiveData.incentiveRevnueWithVAT;

      this.incentiveData.achivedAmount = revAmount + gpAmount;

      if (this.incentiveData.employeePersonalDetails != null && this.incentiveData.employeeData == null) {
        const totalSalary = this.incentiveData.employeePersonalDetails.reduce((sum: any, item: any) => {
          const salary = item.userDetails.userSalary ?? 0; // Use 0 if null
          return sum + salary;
        }, 0);
        console.log(totalSalary)
        this.incentiveData.employeePersonalDetails.forEach((element: any) => {
          element.salesContribution = (element.totalSales / this.incentiveData.incentiveRevnueAchived) * 100;
          element.gpContribution = (element.totalGP / this.incentiveData.incentiveGPAchived) * 100;
          element.salesWeightage = element.salesContribution * (80 / 100);
          element.salaryContribution = element.userDetails.userSalary != null ? (element.userDetails.userSalary / totalSalary) * 100 : 0;
          element.salaryWeightage = element.salaryContribution * (20 / 100);
          element.totalWeightage = element.salesWeightage + element.salaryWeightage;
          element.achivedPayout = element.salesContribution > 0 ? (element.totalWeightage / 100) * this.incentiveData.achivedAmount : 0;
          element.eligiblePayout = element.salesContribution > 0 ? element.achivedPayout * (this.incentiveData.collection) : 0;
          element.incDistributionEligibleFlag = true;
        });
      } else if (this.incentiveData.employeePersonalDetails == null && this.incentiveData.employeeData != null) {
        const totalSalary = this.incentiveData.employeeData.reduce((sum: any, item: any) => {
          const salary = item.incDistributionSalary ?? 0; // Use 0 if null
          return sum + salary;
        }, 0);
        this.incentiveData.employeeData.forEach((element: any) => {
          element.salesContribution = (element.incDistributionSales / this.incentiveData.incentiveRevnueAchived) * 100;
          element.gpContribution = (element.incDistributionGP / this.incentiveData.incentiveGPAchived) * 100;
          element.salesWeightage = element.salesContribution * (80 / 100);
          element.salaryContribution = element.incDistributionSalary != null ? (element.incDistributionSalary / totalSalary) * 100 : 0;
          element.salaryWeightage = element.salaryContribution * (20 / 100);
          element.totalWeightage = element.salesWeightage + element.salaryWeightage;
          element.achivedPayout = element.incDistributionEligible
          element.eligiblePayout = element.salesContribution > 0 ? element.achivedPayout * (this.incentiveData.collection) : 0;
        });
      }
    });
  }

  saveIncentiveData() {
    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure?',
      text: "Incentive for the selected month will be saved and cant be changed.",
      showCancelButton: true,
      confirmButtonText: 'SAVE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        let employeeData: any = [];
        this.incentiveData.employeePersonalDetails.forEach((element: any) => {
          let saveData = {
            incDistributionMonthMasterId: this.incentiveData.incentiveYearMonth,
            incDistributionUserId: element.userDetails,
            incDistributionSales: element.totalSales,
            incDistributionGP: element.totalGP,
            incDistributionSalary: element.userDetails.userSalary,
            incDistributionEligible: element.achivedPayout,
            incDistributionAchived: element.eligiblePayout,
            incDistributionPaid: 0,
            incDistributionEligibleFlag: element.incDistributionEligibleFlag,
          };
          employeeData.push(saveData);
        });
        console.log(employeeData);
        if (employeeData.length > 0) {
          this.service.saveMonthlyBranchIncentiveDetails(employeeData).subscribe((rData) => {
            if (rData.status == "Success") {
              this.appService.createToast('Incentive Details Updated', 'success');
              this.fetchIncentiveDetails();
            }
          });
        }
      }
    });
  }

}
