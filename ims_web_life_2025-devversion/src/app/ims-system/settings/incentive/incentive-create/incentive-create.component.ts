import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { Console } from 'node:console';
@Component({
  selector: 'app-incentive-create',
  templateUrl: './incentive-create.component.html',
  styleUrls: ['./incentive-create.component.css']
})
export class IncentiveCreateComponent implements OnInit {
  @ViewChild('incentiveAmount') incentiveAmount !: ModalComponent;
  userRoleLevel: number = 1;
  companyList: any[] = [];
  branchList: any[] = [];
  isLoading: boolean = false;
  incentiveDetails!: FormGroup;
  isSubmitForm = false;
  isButtonSubmit = false;
  incentiveId: any;
  isEdit: boolean = false;
  incentiveDistribution: any = {
    incDistributionAchived: '',
    incDistributionRevAmount: 0.0,
    incDistributionGPAmount: 0.0,
    incDistributionDeleteFlag: false
  }
  yearlyIncentive: any = {
    incentiveYear: new Date().getFullYear(),
    incentiveYearMonths: [
      {
        incentiveMonth: 1,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 2,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 3,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      }, {
        incentiveMonth: 4,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 5,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 6,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      }, {
        incentiveMonth: 7,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 8,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 9,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      }, {
        incentiveMonth: 10,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 11,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      },
      {
        incentiveMonth: 12,
        incentiveRevnueTarget: 0,
        incentiveGPTarget: 0,
        incentiveMonthWeightage: {
          incWeightRevFactor: 0,
          incWeightSalaryFactor: 0,
          incWeightGPFactor: 0,
          incWeightExpFactor: 0
        },
        incentiveMonthDistribution: []
      }
    ]
  };

  constructor(private router: Router,
    private service: PostAuthService,
    public appService: AppService,
    public fb: FormBuilder,
    private route: ActivatedRoute
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    this.incentiveDetails = this.fb.group({
      incentiveId: [0],
      incentiveDepartment: ['', [Validators.required]],
      incentiveName: ['', [Validators.required]],
      incentiveCompanyId: ['', [Validators.required]],
      incentiveBranch: [null, [Validators.required]],
      incentiveBranchId: ['', [Validators.required]],
      incentiveUserRole: [null],
      incentiveYears: [[]],
      incentiveCurrentYear: [new Date().getFullYear()]
    });

  }

  ngOnInit() {
    this.getAllCompanyList();
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['incentiveId']), environment.secret_key);
      this.incentiveId = bytes.toString(CryptoJS.enc.Utf8);
    });


  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.incentiveId != 0) this.onCompanyChange(this.companyList[0]['companyId'])
      }
    });
  }

  onCompanyChange($event: any) {
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data.map((item: any) => {
          return {
            ...item,
            branchNameView: this.toUpperCase(item.branchName)
          };
        });
        if (this.incentiveId != 0) {
          this.getIncentiveDetailsById()
        }
      }
    });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId == $event);
    this.incentiveDetails.patchValue({ incentiveBranch: selectedBranch });
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  getIncentiveDetailsById() {
    this.isEdit = true;
    this.service.getIncentiveDetailsById({ "incentiveId": this.incentiveId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.incentiveDetails.patchValue({
          incentiveId: rData.data.incentiveId,
          incentiveDepartment: rData.data.incentiveDepartment.toString(),
          incentiveName: rData.data.incentiveName,
          incentiveCompanyId: rData.data.incentiveBranch.branchCompany.companyId,
          incentiveBranch: rData.data.incentiveBranch,
          incentiveBranchId: rData.data.incentiveBranch.branchId,
          incentiveCurrentYear: new Date().getFullYear(),
          incentiveYears: rData.data.incentiveYears
        });
        this.incentiveYearChange();
      } else {

      }
    });



  }

  incentiveYearChange() {
    const incYearList = this.incentiveDetails.get('incentiveYears')?.value;
    let tempData = incYearList.filter((year: any) => year.incentiveYear == this.incentiveDetails.get('incentiveCurrentYear')?.value);
    if (tempData.length > 0) {
      this.yearlyIncentive = tempData[0];
    } else {
      this.yearlyIncentive = {
        incentiveYear: this.incentiveDetails.get('incentiveCurrentYear')?.value,
        incentiveYearMonths: [
          {
            incentiveMonth: 1,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 2,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 3,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          }, {
            incentiveMonth: 4,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 5,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 6,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          }, {
            incentiveMonth: 7,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 8,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 9,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          }, {
            incentiveMonth: 10,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 11,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          },
          {
            incentiveMonth: 12,
            incentiveRevnueTarget: 0,
            incentiveGPTarget: 0,
            incentiveMonthWeightage: {
              incWeightRevFactor: 0,
              incWeightSalaryFactor: 0,
              incWeightGPFactor: 0,
              incWeightExpFactor: 0
            },
            incentiveMonthDistribution: []
          }
        ]
      }
      incYearList.push(this.yearlyIncentive);
      // this.incentiveDetails.patchValue({
      //   incentiveYears: incYearList
      // });
    }
    console.log(incYearList)
  }

  openAmountDistribution() {
    this.incentiveAmount.open();
  }

  saveIncentiveMethod() {
    this.isSubmitForm = true;
    if (this.incentiveDetails.valid) {
      this.isButtonSubmit = true;
      let yearsArray = [];
      yearsArray.push(this.yearlyIncentive);
      this.incentiveDetails.patchValue({ incentiveYears: yearsArray });
      this.service.saveIncentiveMaster(this.incentiveDetails.value).subscribe((rData: any) => {
        if (rData.statusCode == 200 && rData.status === 'Success') {
          this.appService.createToast('Incentive Master Created', 'success');
          this.navigateToincentiveList()
        }
      });
    } else {
      this.isButtonSubmit = false;
      this.appService.createToast('Enter Required field', 'error');
    }
  }

  addDistributionRow(element: any) {
    element.push({ ...this.incentiveDistribution });
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }


  updateIncentiveMethod() {
    this.isSubmitForm = true;
    if (this.incentiveDetails.valid) {
      this.isButtonSubmit = true;
      // let yearsArray = [];
      // yearsArray.push(this.yearlyIncentive);
      // this.incentiveDetails.patchValue({ incentiveYears: yearsArray });
      this.service.updateIncentiveMaster(this.incentiveDetails.value).subscribe((rData: any) => {
        if (rData.statusCode == 200 && rData.status === 'Success') {
          this.appService.createToast('Incentive Master Updated', 'success');
          this.navigateToincentiveList()
        }
      });
    } else {
      this.isButtonSubmit = false;
      this.appService.createToast('Enter Required field', 'error');
    }
  }

  navigateToincentiveList() {
    this.router.navigate(['/access-module/settings/incentive-settings']);
  }
}
