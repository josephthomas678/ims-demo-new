import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { th } from 'date-fns/locale';
import { firstValueFrom } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-monthly-incentives-v2',
  templateUrl: './monthly-incentives-v2.component.html',
  styleUrls: ['./monthly-incentives-v2.component.css']
})
export class MonthlyIncentivesV2Component {
  @ViewChild('targetModal') targetModal!: ModalComponent;
  isLoading: boolean = false;
  isSearch: boolean = false;
  isSubmit: boolean = false;
  isBrachIncentive: boolean = false;
  companyList: any[] = [];
  branchList: any[] = [];
  incTypeList: any[] = [];
  userList: any[] = [];
  branchIncentiveList: any[] = [];
  branchIncentiveData: any = null;
  userIncentiveList: any[] = [];
  userIncentiveData: any = null;
  selectedIncentiveData: any = null;
  colors: any[] = ["orange", "skyblue", "green"];

  filterParams: any = {
    companyId: '',
    incentiveType: '',
    incUserId: null,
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
    this.getUserList();
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
      }
    });
  }
  getUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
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

  async fetchIncentiveDetails() {
    this.isSearch = true;
    this.userIncentiveData = null;
    this.branchIncentiveData = null;
    this.branchIncentiveList = [];
    this.userIncentiveList = [];
    try {
      this.loading();
      if (this.filterParams.incentiveType == 2) {
        this.filterParams.incentiveType = "1";

        this.isBrachIncentive = false;
        await this.getIncentiveDetailsAsync(this.filterParams, 1);
        this.filterParams.incentiveType = "2";
        await this.getIncentiveDetailsAsync(this.filterParams, 2);

      } else {
        this.isBrachIncentive = true;
        await this.getIncentiveDetailsAsync(this.filterParams, 1);

      }
    } catch (error) {
      this.appService.createToast('Some error occurred, Please try again', 'error');
    } finally {
      this.isSearch = false;
    }
  }

  private async getIncentiveDetailsAsync(filterParams: any, type: number): Promise<void> {
    const response = await firstValueFrom(
      this.service.getIncentiveListByDetailsV2(filterParams)
    );
    if (response.status === 'Success') {
      if (response.data.length > 0) {
        if (type === 1) {
          this.branchIncentiveList = response.data;
          await this.getSelectedIncentiveDetails(this.branchIncentiveList[0].incentiveMasterId, type);
        } else if (type === 2) {
          this.userIncentiveList = response.data;
          await this.getSelectedIncentiveDetails(this.userIncentiveList[0].incentiveMasterId, type);
        }
      } else {
        this.appService.createToast('No incentives found for selected criteria', 'error');
      }
    } else {
      this.branchIncentiveData = null;
      throw new Error('API Error');
    }
  }

  getSelectedIncentiveDetails(incentiveMasterId: any, type: number): Promise<any> {
    return new Promise((resolve, reject) => {
      const filterData = {
        incentiveMasterId,
        incUserId: this.filterParams.incUserId,
        incYear: this.filterParams.incYear,
        incMonth: this.filterParams.incMonth
      };

      if (type === 2) {
        Swal.update({
          html: 'Fetching User Incentive...',
          showConfirmButton: false,
          allowOutsideClick: false,
        });
        Swal.showLoading();
      }

      this.service.getSelectedIncentiveDataV2(filterData).subscribe({
        next: (rData) => {
          this.isLoading = false;

          if (rData.status === "Success") {
            if (type === 1) {
              this.branchIncentiveData = rData.data;
              this.branchIncentiveDataFormatting();
            } else if (type === 2) {
              this.userIncentiveData = rData.data;
              this.userIncentiveDataFormatting();
            }
            resolve(rData); // Resolve with data
          } else {
            this.appService.createToast('No incentives found for selected criteria', 'error');
            reject(new Error('No data')); // Reject on failure
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.appService.createToast('Failed to fetch incentive details', 'error');
          reject(err); // Reject on HTTP/network error
        }
      });
    });
  }
  branchIncentiveDataFormatting() {
    if (this.branchIncentiveData && this.branchIncentiveData.employeeData == null) {
      const dayStatus = this.getLeaveDayStats(this.branchIncentiveData.leaveDays);
      this.branchIncentiveData.incentivePeriods.forEach((period: any) => {
        const today = new Date();
        const monthDays = new Date(this.filterParams.incYear, this.filterParams.incMonth, 0).getDate();
        console.log("Inside Branch", monthDays, this.filterParams.incMonth)
        let currentDays: number = monthDays;
        if (today.getMonth() + 1 == this.filterParams.incMonth) {
          currentDays = today.getDate() - dayStatus.tillNow;
          console.log(today.getMonth(), "Inside Branch", currentDays)
        }
        console.log(today.getMonth(), "Outside Branch", currentDays)
        const totalDays = monthDays - dayStatus.total;
        period.inmpTarget.forEach((target: any) => {
          let mandatoryFailed = false;
          period.totalAchievedAmount = 0;
          if (period.incentiveTargetType != 1) {
            target.markerConfig = {};
            target.threshold = {};
            target.inmmtTargetForecast = parseFloat(((((target.inmmtFactorTargetAchived / currentDays) * totalDays) / target.inmmtFactorTarget) * 100).toFixed(2));
            const maxAchived = Math.max(...target.inmmtDistribution.map((item: any) => item.inmDistributionAchived));
            target.maxAchived = maxAchived;
            target.inmtFactorAcheivePercentage = (target.inmmtFactorTargetAchived / target.inmmtFactorTarget) * 100;
            target.inmtDistributionTiers = [];
            let i = 1;
            target.threshold["0"] = {
              "color": "red",
              "bgOpacity": 0.2
            };
            target.inmmtDistribution.forEach((dist: any) => {
              if (parseFloat(dist.inmDistributionAchived) > 0) {
                let tempData = {
                  milestone: dist.inmDistributionAchived == maxAchived ? 100 : parseFloat(((dist.inmDistributionAchived / maxAchived) * 100).toFixed(2)),
                  display: dist.inmDistributionAchived,
                  amount: null
                }
                target.inmtDistributionTiers.push(tempData);
              }
              target.markerConfig[(dist.inmDistributionAchived / maxAchived) * 100] = {
                color: "#007bff",
                size: 0,
                label: "Tier " + i,
                type: "line",
                font: "9px arial"
              };

              target.threshold[(dist.inmDistributionAchived / maxAchived) * 100] = {
                "color": target.inmmtDistribution.length > 1 ? this.colors[i - 1] : "green",
                "bgOpacity": 0.2
              };
              i++;
            });
            const distributions = target.inmmtDistribution || [];
            target.inmmtMinDistribution = distributions.length
              ? Math.min(...distributions.map((d: any) => d.inmDistributionAchived))
              : null;
            target.inmtEligibleFlag = false;
            if (target.inmmtFactorTargetAchived >= target.inmmtMinDistribution) target.inmtEligibleFlag = true;
            if (target.inmmtMandatoryFlag && target.inmmtFactorTargetAchived < target.inmmtMinDistribution) {
              mandatoryFailed = true;
            }
            const bestDist = distributions.reduce((best: any, d: any) => {
              return target.inmmtFactorTargetAchived >= d.inmDistributionAchived &&
                (!best || d.inmDistributionAchived > best.inmDistributionAchived)
                ? d : best;
            }, null);
            if (bestDist) {
              target.bestDistribution = bestDist;
              if (target.inmmtDistributiomType === 0) {
                target.inmmtAmountEligible = bestDist.inmDistributionAmount;
              } else {
                target.inmmtAmountEligible = bestDist.inmDistributionAmount;
              }
              period.totalAchievedAmount += target.inmmtAmountEligible;
            } else {
              target.inmmtEligibleAmount = null;
              target.inmmtEligibleAchieved = null;
              target.inmmtAmountEligible = 0;
            }

          }
          if (mandatoryFailed) {
            period.totalAchievedAmount = 0;
            period.eligiblePayout = 0;
            period.incDistributionEligibleFlag = false;
          } else {
            period.incDistributionEligibleFlag = true;
            period.eligiblePayout = period.totalAchievedAmount * (this.branchIncentiveData.incentiveSaleCollection / 100);
          }
          if (this.isBrachIncentive && this.branchIncentiveData.usersList.length > 0) {
            period.branchUserIncentives = [];
            this.branchIncentiveData.usersList.forEach((user: any) => {
              user.totalAchievedAmount = period.totalAchievedAmount;
              user.actualTotalAchievedAmount = period.totalAchievedAmount;
              user.eligiblePayout = period.eligiblePayout;
              user.totalLeaveDays = 0;
              user.incDistributionEligibleFlag = period.incDistributionEligibleFlag;
              period.branchUserIncentives.push(user);
            });
          }
        });

      });
      this.isBrachIncentive ? Swal.close() : '';
    } else if (this.branchIncentiveData && this.branchIncentiveData.employeeData != null) {

      this.branchIncentiveData.employeeData.forEach((staff: any) => {
        if (staff.incEmpDistributionUserId === null) {
          staff.currentPeriod = this.branchIncentiveData.incentivePeriods.find((item: any) => item.inmpId === staff.incEmpDistributionPeriod.inmpId);
          staff.currentPeriod.inmpTarget.forEach((target: any) => {
            target.markerConfig = {};
            target.threshold = {};
            const maxAchived = Math.max(...target.inmmtDistribution.map((item: any) => item.inmDistributionAchived));
            target.maxAchived = maxAchived;
            // let currentTarget = staff.incEmpDistributionTargetData.find((item: any) => item.inmpId === staff.incEmpDistributionPeriod.inmpId);
            let targetAchived = staff.incEmpDistributionTargetData.find((item: any) => item.incEmpTagetData.inmmtId === target.inmmtId);

            target.inmtFactorAcheivePercentage = (targetAchived.incEmpTagetDataAchived / target.inmmtFactorTarget) * 100;
            target.inmtDistributionTiers = [];
            let i = 1;
            target.threshold["0"] = {
              "color": "red",
              "bgOpacity": 0.2
            };
            target.inmmtDistribution.forEach((dist: any) => {
              if (parseFloat(dist.inmDistributionAchived) > 0) {
                let tempData = {
                  milestone: dist.inmDistributionAchived == maxAchived ? 100 : parseFloat(((dist.inmDistributionAchived / maxAchived) * 100).toFixed(2)),
                  display: dist.inmDistributionAchived,
                  amount: null
                }
                target.inmtDistributionTiers.push(tempData);
              }
              target.markerConfig[(dist.inmDistributionAchived / maxAchived) * 100] = {
                color: "#007bff",
                size: 0,
                label: "Tier " + i,
                type: "line",
                font: "9px arial"
              };

              target.threshold[(dist.inmDistributionAchived / maxAchived) * 100] = {
                "color": target.inmmtDistribution.length > 1 ? this.colors[i - 1] : "green",
                "bgOpacity": 0.2
              };
              i++;
            });
          });
        }
      });
      console.log("targetAchived", this.branchIncentiveData);
      this.isBrachIncentive ? Swal.close() : '';
    }
  }

  findCurrentTier(achieved: number, distributions: any[]): any | null {
    if (!distributions || distributions.length === 0) return null;
    const sorted = [...distributions].sort((a, b) =>
      a.inmDistributionAchived - b.inmDistributionAchived
    );
    let currentTier = null;
    for (const dist of sorted) {
      if (achieved >= dist.inmDistributionAchived) {
        currentTier = dist;
      } else {
        break;
      }
    }

    return currentTier;
  }
  getPreviousTier(achieved: number, distributions: any[]): any | null {
    if (!distributions?.length) return null;
    const sorted = [...distributions].sort(
      (a, b) => a.inmDistributionAchived - b.inmDistributionAchived
    );

    let previous: any = null;
    let current: any = null;

    for (const tier of sorted) {
      if (achieved >= tier.inmDistributionAchived) {
        previous = current;
        current = tier;
      } else {
        break;
      }
    }
    return previous; // may be null if we are still on the first tier
  }
  userIncentiveDataFormatting() {
    if (this.userIncentiveData && this.userIncentiveData.employeeData == null) {
      console.log("userIncentiveData 1");
      const dayStatus = this.getLeaveDayStats(this.userIncentiveData.leaveDays);
      this.userIncentiveData.incentivePeriods.forEach((period: any) => {
        const today = new Date();
        const monthDays = new Date(this.filterParams.incYear, this.filterParams.incMonth, 0).getDate();
        let currentDays: number = monthDays;
        if (today.getMonth() + 1 == this.filterParams.incMonth) {
          currentDays = today.getDate() - dayStatus.tillNow;
        }
        const totalDays = monthDays - dayStatus.total;
        period.totalLeaveDays = 0;
        let salaryEligible = 0
        if (this.branchIncentiveData.incentivePeriods.length > 0 && this.branchIncentiveData.employeeData == null) {
          if (this.branchIncentiveData.incentivePeriods[0].incDistributionEligibleFlag == true) {
            const mandatoryEntries = period.inmpTarget.filter((item: any) => item.inmmtMandatoryFlag === true);
            const distribution = this.findCurrentTier(mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtFactorTargetAchived : 0, mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtDistribution : 0);
            salaryEligible = period.inmpUser.userSalary * (distribution ? distribution.inmDistributionAmount : 0);
          } else {
            const mandatoryEntries = period.inmpTarget.filter((item: any) => item.inmmtMandatoryFlag === true);
            const distribution = this.getPreviousTier(mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtFactorTargetAchived : 0, mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtDistribution : 0);
            salaryEligible = period.inmpUser.userSalary * (distribution ? distribution.inmDistributionAmount : 0);
          }
        } else if (this.branchIncentiveData.employeeData != null) {
          let filterdBranchData = this.branchIncentiveData.employeeData.filter((item: any) => item.incEmpDistributionUserId == null);
          if (filterdBranchData.length > 0) {
            if (filterdBranchData[0].incEmpDistributionEligibleFlag == true) {
              const mandatoryEntries = period.inmpTarget.filter((item: any) => item.inmmtMandatoryFlag === true);
              const distribution = this.findCurrentTier(mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtFactorTargetAchived : 0, mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtDistribution : 0);
              salaryEligible = period.inmpUser.userSalary * (distribution ? distribution.inmDistributionAmount : 0);
            } else {
              const mandatoryEntries = period.inmpTarget.filter((item: any) => item.inmmtMandatoryFlag === true);
              const distribution = this.getPreviousTier(mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtFactorTargetAchived : 0, mandatoryEntries.length>0 ? mandatoryEntries[0].inmmtDistribution : 0);
              salaryEligible = period.inmpUser.userSalary * (distribution ? distribution.inmDistributionAmount : 0);
            }
          }
        } else {
          salaryEligible = 0;
        }
        console.log("salaryEligible", salaryEligible);
        period.totalAchievedAmount = 0;
        period.actualTotalAchievedAmount = 0;
        period.inmpTarget.forEach((target: any) => {
          let mandatoryFailed = false;
          if (period.incentiveTargetType != 1) {
            target.markerConfig = {};
            target.threshold = {};
            target.inmmtTargetForecast = parseFloat(((((target.inmmtFactorTargetAchived / currentDays) * totalDays) / target.inmmtFactorTarget) * 100).toFixed(2));
            target.maxAchived = Math.max(...target.inmmtDistribution.map((item: any) => item.inmDistributionAchived));
            target.inmtFactorAcheivePercentage = (target.inmmtFactorTargetAchived / target.inmmtFactorTarget) * 100;
            target.inmtDistributionTiers = [];
            let i = 1;
            target.threshold["0"] = {
              "color": "red",
              "bgOpacity": 0.2
            };
            target.inmmtDistribution.forEach((dist: any) => {
              if (parseFloat(dist.inmDistributionAchived) > 0) {
                let tempData = {
                  milestone: dist.inmDistributionAchived == target.maxAchived ? 100 : parseFloat(((dist.inmDistributionAchived / target.maxAchived) * 100).toFixed(2)),
                  display: dist.inmDistributionAchived,
                  amount: null
                }
                target.inmtDistributionTiers.push(tempData);
              }
              target.markerConfig[(dist.inmDistributionAchived / target.maxAchived) * 100] = {
                color: "#007bff",
                size: 0,
                label: "Tier " + i,
                type: "line",
                font: "9px arial"
              };
              target.threshold[(dist.inmDistributionAchived / target.maxAchived) * 100] = {
                "color": target.inmmtDistribution.length > 1 ? this.colors[i - 1] : "green",
                "bgOpacity": 0.2
              };
              i++;
            });
            const distributions = target.inmmtDistribution || [];
            target.inmmtMinDistribution = distributions.length
              ? Math.min(...distributions.map((d: any) => d.inmDistributionAchived))
              : null;
            target.inmtEligibleFlag = false;
            if (target.inmmtFactorTargetAchived >= target.inmmtMinDistribution) target.inmtEligibleFlag = true;
            if (target.inmmtMandatoryFlag && target.inmmtFactorTargetAchived < target.inmmtMinDistribution) {
              mandatoryFailed = true;
            }
            const bestDist = distributions.reduce((best: any, d: any) => {
              return target.inmmtFactorTargetAchived >= d.inmDistributionAchived &&
                (!best || d.inmDistributionAchived > best.inmDistributionAchived)
                ? d : best;
            }, null);
            if (bestDist) {
              target.bestDistribution = bestDist;
              if (target.inmmtDistributiomType === 0) {
                target.inmmtAmountEligible = target.inmmtFactorType == 0 ? salaryEligible * 0.2 : salaryEligible * 0.8;
              } else {
                target.inmmtAmountEligible = bestDist.inmDistributionAmount;
              }
              period.totalAchievedAmount += target.inmmtAmountEligible;
              period.actualTotalAchievedAmount += target.inmmtAmountEligible;
            } else {
              target.inmmtEligibleAmount = null;
              target.inmmtEligibleAchieved = null;
              target.inmmtAmountEligible = 0;
            }
          }
          if (mandatoryFailed) {
            period.totalAchievedAmount = 0;
            period.incDistributionEligibleFlag = false;
          } else {
            period.incDistributionEligibleFlag = true;
            period.eligiblePayout = period.totalAchievedAmount * (this.branchIncentiveData.incentiveSaleCollection / 100);
          }
        });
      });
      Swal.close();
    } else if (this.userIncentiveData && this.userIncentiveData.employeeData != null) {
      console.log("userIncentiveData 21");
      const dayStatus = this.getLeaveDayStats(this.userIncentiveData.leaveDays);
      this.userIncentiveData.employeeData.forEach((staff: any) => {
        staff.currentPeriod = this.userIncentiveData.incentivePeriods.find((item: any) => item.inmpId === staff.incEmpDistributionPeriod.inmpId);
        // staff.currentPeriod.inmpTarget.forEach((target: any) => {

        // });
      });
      Swal.close();
    }
    else {
      console.log("userIncentiveData 31");
      Swal.close();
    }
  }
  updateEligibleAmountBasedOnLeave(period: any) {
    const currentEligible = period.actualTotalAchievedAmount;
    const monthDays = new Date(this.filterParams.incYear, this.filterParams.incMonth, 0).getDate();
    const perDayEligible = currentEligible / monthDays;
    const adjustedEligible = currentEligible - (perDayEligible * period.totalLeaveDays);
    period.eligiblePayout = adjustedEligible * (this.branchIncentiveData.incentiveSaleCollection / 100);
    period.totalAchievedAmount = adjustedEligible;
  }
  updateBranchEligibleAmountBasedOnLeave(staff: any) {
    const currentEligible = staff.actualTotalAchievedAmount;
    const monthDays = new Date(this.filterParams.incYear, this.filterParams.incMonth, 0).getDate();
    const perDayEligible = currentEligible / monthDays;
    const adjustedEligible = currentEligible - (perDayEligible * staff.totalLeaveDays);
    staff.eligiblePayout = adjustedEligible * (this.branchIncentiveData.incentiveSaleCollection / 100);
    staff.totalAchievedAmount = adjustedEligible;
  }
  getLeaveDayStats(leaves: any[]): { total: number, tillNow: number } {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-based
    const today = now.getDate();
    let total = 0;
    let tillNow = 0;
    leaves.forEach(leave => {
      const start = new Date(leave.incLeaveFrom);
      const end = new Date(leave.incLeaveTo);
      // Loop through each day in the leave range
      let current = new Date(start);
      while (current <= end) {
        const date = new Date(current);
        if (date.getFullYear() === currentYear && date.getMonth() === currentMonth) {
          total++;
          if (date.getDate() <= today) {
            tillNow++;
          }
        }
        // Increment by 1 day
        current.setDate(current.getDate() + 1);
      }
    });
    return { total, tillNow };
  }
  viewTargetDetails(target: any) {
    console.log(target);
    this.selectedIncentiveData = target;
    this.targetModal.open();
  }

  loading() {
    Swal.fire({
      title: 'Please Wait!',
      html: 'Fetching Branch Incentive...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
  }
  saveUserIncentiveDistributionData() {
    if (this.userIncentiveData != null && this.branchIncentiveData.employeeData != null) {
      let distributionData: any[] = [];
      this.userIncentiveData.incentivePeriods.forEach((period: any) => {
        let tempTarget: any[] = [];
        period.inmpTarget.forEach((target: any) => {
          let tempTargetData = {
            incEmpTagetDataMasterId: target.bestDistribution,
            incEmpTagetData: this.shallowNullifyObjects(target),
            incEmpTagetDataAchived: target.inmmtFactorTargetAchived
          }
          tempTarget.push(tempTargetData);
        });
        let tempUser = {
          incEmpDistributionUserId: period.inmpUser,
          incEmpDistributionPeriod: this.shallowNullifyObjects(period),
          incEmpDistributionEligible: period.incDistributionEligibleFlag ? period.eligiblePayout : 0,
          incEmpDistributionAchived: period.totalAchievedAmount,
          incEmpDistributionAchivedNoLeave: period.totalAchievedAmount,
          incEmpDistributionLeaveDays: period.totalLeaveDays,
          incEmpDistributionPaid: 0,
          incEmpDistributionEligibleFlag: period.incDistributionEligibleFlag,
          incEmpDistributionTargetData: tempTarget,
          incEmpDistributionWeightageData: []
        }
        distributionData.push(tempUser);
      });
      if (distributionData.length > 0) {
        this.service.saveMonthlyBranchIncentiveDetailsV2(distributionData).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.appService.createToast('Incentive details saved successfully', 'success');
            this.fetchIncentiveDetails();
          } else {
            this.appService.createToast('Failed to save incentive details, Please try again', 'error');
          }
        });
      } else {
        this.appService.createToast("Can't save, No incentives details found", 'error');
      }
    } else if (this.branchIncentiveData.employeeData == null) {
      this.appService.createToast("Can't save, Please Save Branch Wise Incentive To Proceed", 'error');
    } else {
      this.appService.createToast("Can't save, No incentives details found", 'error');
    }
  }
  saveIncentiveDistributionData() {
    if (this.isBrachIncentive && this.branchIncentiveData != null) {
      let distributionData: any[] = [];
      this.branchIncentiveData.incentivePeriods.forEach((period: any) => {
        let tempTarget: any[] = [];
        period.inmpTarget.forEach((target: any) => {
          let tempTargetData = {
            incEmpTagetDataMasterId: target.bestDistribution,
            incEmpTagetData: this.shallowNullifyObjects(target),
            incEmpTagetDataAchived: target.inmmtFactorTargetAchived
          }
          tempTarget.push(tempTargetData);
        });

        let temp = {
          incEmpDistributionUserId: null,
          incEmpDistributionPeriod: this.shallowNullifyObjects(period),
          incEmpDistributionEligible: period.incDistributionEligibleFlag ? period.eligiblePayout : 0,
          incEmpDistributionAchived: period.totalAchievedAmount,
          incEmpDistributionAchivedNoLeave: period.totalAchievedAmount,
          incEmpDistributionLeaveDays: 0,
          incEmpDistributionPaid: 0,
          incEmpDistributionEligibleFlag: period.incDistributionEligibleFlag,
          incEmpDistributionTargetData: tempTarget,
          incEmpDistributionWeightageData: []

        }
        distributionData.push(temp);
        period.branchUserIncentives.forEach((user: any) => {
          let tempUser = {
            incEmpDistributionUserId: user.userIncentiveUserId,
            incEmpDistributionPeriod: this.shallowNullifyObjects(period),
            incEmpDistributionEligible: period.incDistributionEligibleFlag ? user.eligiblePayout : 0,
            incEmpDistributionAchived: user.totalAchievedAmount,
            incEmpDistributionAchivedNoLeave: user.actualTotalAchievedAmount,
            incEmpDistributionLeaveDays: user.totalLeaveDays,
            incEmpDistributionPaid: 0,
            incEmpDistributionEligibleFlag: user.incDistributionEligibleFlag,
            incEmpDistributionTargetData: tempTarget,
            incEmpDistributionWeightageData: []

          }
          distributionData.push(tempUser);
        });
      });
      console.log(distributionData);
      if (distributionData.length > 0) {
        this.service.saveMonthlyBranchIncentiveDetailsV2(distributionData).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.appService.createToast('Incentive details saved successfully', 'success');
            this.fetchIncentiveDetails();
          } else {
            this.appService.createToast('Failed to save incentive details, Please try again', 'error');
          }
        });
      } else {
        this.appService.createToast("Can't save, No incentives details found", 'error');
      }
    } else if (!this.isBrachIncentive && this.userIncentiveData != null) {

    } else {
      this.appService.createToast("Can't save, No incentives details found", 'error');
    }
  }
  shallowNullifyObjects(obj: any): any {
    if (obj === null || obj === undefined) return null;

    const newObj: any = {};
    for (const key of Object.keys(obj)) {
      const value = obj[key];
      if (typeof value === 'object' && value !== null) {
        // For objects and arrays, just set to null
        newObj[key] = null;
      } else {
        // Keep primitive values as they are
        newObj[key] = value;
      }
    }
    return newObj;
  }
}
