import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { PostAuthService } from 'src/app/service/post-auth.service';

interface Incentive {
  incentiveType: number;
  incentiveTargetType: number;
  incentivePeriods: IncentivePeriod[];
  leaveDays: any[]; // Define proper type if possible
  // Add other properties as needed
}

interface IncentivePeriod {
  inmpTarget: Target[];
  totalAchievedAmount: number;
  incDistributionEligibleFlag: boolean;
  eligiblePayout: number;
  inmpUser?: { userSalary: number }; // Optional for type 2
  incentiveTargetType: number;
}

interface Target {
  inmmtFactorType: number;
  inmmtFactorTargetAchived: number;
  inmmtFactorTarget: number;
  inmmtTargetForecast: number;
  inmtFactorAcheivePercentage: number;
  inmmtDistribution: Distribution[];
  inmtDistributionTiers: Milestone[];
  markerConfig: any;
  threshold: any;
  maxAchived?: number;
  inmmtMinDistribution?: number;
  inmtEligibleFlag?: boolean;
  inmmtMandatoryFlag: boolean;
  inmmtAmountEligible: number;
  inmmtDistributiomType: number; // Note: Typo in original, assuming 'distributionType'
  inmDistributionAchived?: number; // If needed
}

interface Distribution {
  inmDistributionAchived: number;
  inmDistributionAmount: number;
}

interface Milestone {
  milestone: number;
  display: number;
  amount: number | null;
}

@Component({
  selector: 'app-branch-incentive',
  templateUrl: './branch-incentive.component.html',
  styleUrls: ['./branch-incentive.component.css']
})
export class BranchIncentiveComponent implements OnInit {
  @ViewChild('walletModal') walletModal!: ModalComponent;
  @Input() companyList: any[] = [];
  branchList: any[] = [];
  incentiveCompany: string = '0';
  incentiveBranch: string = '0';
  userRoleLevel: number;
  userId: string;
  currentEmployee: any;
  isLoading: boolean = false;
  monthName: string = '';
  incentives: Incentive[] = [];
  branchIncentiveList: any[] = [];
  branchIncentiveData: Incentive | null = null;

  private readonly colors: string[] = ['orange', 'skyblue', 'green'];

  constructor(private authService: PostAuthService) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
  }

  ngOnInit(): void {
    if (this.userRoleLevel === 5) {
      const allowedBranches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '[]')));
      if (allowedBranches.length > 0) {
        this.incentiveCompany = this.companyList[0]?.companyId?.toString() || '0';
        this.incentiveBranch = allowedBranches[0]?.userBranchMasterId?.branchId?.toString() || '0';
        this.onIncentiveCompanyselect(this.incentiveCompany);
      }
    } else {
      this.incentiveCompany = this.companyList[0]?.companyId?.toString() || '0';
      this.incentiveBranch = this.companyList[0]?.companyBranches[0]?.branchId?.toString() || '0';
      this.onIncentiveCompanyselect(this.incentiveCompany);
    }
  }

  onIncentiveCompanyselect(event: string): void {
    const selectedCompany = this.companyList.find(company => company.companyId === +event);
    this.branchList = selectedCompany?.companyBranches || [];
    this.onIncentiveBranchselect();
  }

  onIncentiveBranchselect(): void {
    const year = new Date().getFullYear();
    const month = new Date().getMonth() + 1;
    const branchId = parseInt(this.incentiveBranch, 10);
    this.getIncentiveDetails(year, month, branchId);
    this.getBranchIncentiveDetails(year, month, branchId, 1);
  }

  private getIncentiveDetails(year: number, month: number, branchId: number): void {
    const apiCall = this.userRoleLevel === 5
      ? this.authService.getUserIncentiveDashData({ branchId, month, year, userId: this.userId })
      : this.authService.getIncentiveDashData({ branchId, month, year });

    apiCall.subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.initIncentiveChart(rData.data);
      }
    });
  }

  private getBranchIncentiveDetails(year: number, month: number, branchId: number, incentiveType: number): void {
    const filterParams = {
      companyId: this.incentiveCompany,
      incentiveType,
      incUserId: null,
      branchId,
      incType: '',
      incYear: year,
      incMonth: month
    };

    this.authService.getIncentiveListByDetailsV2(filterParams).subscribe((rData: any) => {
      if (rData.status === 'Success' && rData.data.length > 0) {
        this.branchIncentiveList = rData.data;
        this.getSelectedIncentiveDetails(this.branchIncentiveList[0].incentiveMasterId, year, month, incentiveType);
      } else {
        this.branchIncentiveList = [];
      }
    });
  }

  private getSelectedIncentiveDetails(incentiveMasterId: number, year: number, month: number, incentiveType: number): void {
    this.isLoading = true;
    if (incentiveType === 1) {
      this.branchIncentiveData = null;
    }
    const filterData = { incentiveMasterId, incUserId: null, incYear: year, incMonth: month };
    this.authService.getSelectedIncentiveDataV2(filterData).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        const incentive = this.processIncentive(rData.data);
        if (incentiveType === 1) {
          this.branchIncentiveData = incentive;
        }
      }
      this.isLoading = false;
    });
  }

  private initIncentiveChart(data: any[]): void {
    this.incentives = data.map(incentive => this.processIncentive(incentive));
  }

  private processIncentive(incentive: Incentive): Incentive {
    const stats = this.getLeaveDayStats(incentive.leaveDays);
    const today = new Date();
    const monthDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const currentDays = today.getDate() - stats.tillNow;
    const totalDays = monthDays - stats.total;

    incentive.incentivePeriods.forEach((period: IncentivePeriod) => {
      let mandatoryFailed = false;
      period.totalAchievedAmount = 0;

      period.inmpTarget.forEach((target: Target) => {
        target.inmmtTargetForecast = parseFloat(((((target.inmmtFactorTargetAchived / currentDays) * totalDays) / target.inmmtFactorTarget) * 100).toFixed(2));
        const maxAchived = Math.max(...target.inmmtDistribution.map(item => item.inmDistributionAchived));
        target.inmtFactorAcheivePercentage = (target.inmmtFactorTargetAchived / target.inmmtFactorTarget) * 100;
        target.inmtDistributionTiers = [];
        target.markerConfig = {};
        target.threshold = { '0': { color: 'red', bgOpacity: 0.2 } };

        let i = 1;
        target.inmmtDistribution.forEach((dist: Distribution) => {
          if (dist.inmDistributionAchived > 0) {
            const milestone = dist.inmDistributionAchived === maxAchived ? 100 : parseFloat(((dist.inmDistributionAchived / maxAchived) * 100).toFixed(2));
            const amount = (period.incentiveTargetType === 1)
              ? target.inmmtFactorTarget * (dist.inmDistributionAchived / 100)
              : null;

            target.inmtDistributionTiers.push({ milestone, display: dist.inmDistributionAchived, amount });
          }

          const thresholdKey = (dist.inmDistributionAchived / maxAchived) * 100;
          target.markerConfig[thresholdKey] = {
            color: '#007bff',
            size: 8,
            label: `Tier ${i}`,
            type: 'line',
            font: '9px arial'
          };

          target.threshold[thresholdKey] = {
            color: target.inmmtDistribution.length > 1 ? this.colors[i - 1] : 'green',
            bgOpacity: 0.2
          };
          i++;
        });

        const distributions = target.inmmtDistribution || [];
        target.inmmtMinDistribution = distributions.length ? Math.min(...distributions.map(d => d.inmDistributionAchived)) : undefined;
        target.inmtEligibleFlag = target.inmmtFactorTargetAchived >= (target.inmmtMinDistribution ?? 0);

        if (target.inmmtMandatoryFlag && !target.inmtEligibleFlag) {
          mandatoryFailed = true;
        }

        const bestDist = distributions.reduce((best: Distribution | null, d: Distribution) => {
          return target.inmmtFactorTargetAchived >= d.inmDistributionAchived && (!best || d.inmDistributionAchived > best.inmDistributionAchived) ? d : best;
        }, null);

        if (bestDist) {
          let amountEligible: number;
          if (incentive.incentiveType === 2) {
            const salaryDist = target.inmmtFactorType === 0 ? (period.inmpUser?.userSalary ?? 0) * 0.2 : (period.inmpUser?.userSalary ?? 0) * 0.8;
            amountEligible = target.inmmtDistributiomType === 0 ? bestDist.inmDistributionAmount * salaryDist : bestDist.inmDistributionAmount;
          } else {
            amountEligible = bestDist.inmDistributionAmount;
          }
          target.inmmtAmountEligible = amountEligible;
          period.totalAchievedAmount += amountEligible;
        } else {
          target.inmmtAmountEligible = 0;
        }
      });

      if (mandatoryFailed) {
        period.totalAchievedAmount = 0;
        period.incDistributionEligibleFlag = false;
        period.eligiblePayout = 0;
      } else {
        period.incDistributionEligibleFlag = true;
        period.eligiblePayout = period.totalAchievedAmount;
      }
    });

    return incentive;
  }

  private getLeaveDayStats(leaves: any[]): { total: number; tillNow: number } {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const today = now.getDate();
    let total = 0;
    let tillNow = 0;

    leaves.forEach(leave => {
      const start = new Date(leave.incLeaveFrom);
      const end = new Date(leave.incLeaveTo);
      let current = new Date(start);

      while (current <= end) {
        const date = new Date(current);
        if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
          total++;
          if (date.getDate() <= today) {
            tillNow++;
          }
        }
        current.setDate(current.getDate() + 1);
      }
    });

    return { total, tillNow };
  }

  showEmployeeWallet(): void {
    this.isLoading = true;
    this.currentEmployee = null;
    const monthAbbr = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const currentMonth = new Date().getMonth()
    this.monthName = monthAbbr[currentMonth - 1];
    this.authService.getSalesManWalletDetails({ userId: this.userId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.currentEmployee = rData.data;
        this.currentEmployee.totalPaid = 0;
        this.currentEmployee.walletAchivedAmount = this.currentEmployee.walletAchivedAmount ?? 0; // Ensure defined
        this.currentEmployee.walletTotalAmount = this.currentEmployee.walletTotalAmount ?? 0;

        rData.data.walletTransaction.forEach((transaction: any) => {
          if (transaction.incWalletTransactionType) {
            this.currentEmployee.totalPaid += transaction.incWalletAmount;
          }
        });

        this.currentEmployee.totalEligible = Math.round((this.currentEmployee.walletTotalAmount - this.currentEmployee.totalPaid) * 100) / 100;
        this.currentEmployee.totalOnHold = Math.round((this.currentEmployee.walletTotalAmount - this.currentEmployee.walletAchivedAmount) * 100) / 100;
        this.currentEmployee.totalQualified = Math.round((this.currentEmployee.walletAchivedAmount - this.currentEmployee.totalPaid) * 100) / 100;
      }
      this.isLoading = false;
      this.walletModal.open();
    });
  }
}