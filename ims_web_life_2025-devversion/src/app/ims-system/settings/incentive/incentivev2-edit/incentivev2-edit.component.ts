import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { catchError, throwError } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-incentivev2-edit',
  templateUrl: './incentivev2-edit.component.html',
  styleUrls: ['./incentivev2-edit.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Incentivev2EditComponent implements OnInit {
  isLoadingCompanies: boolean = false;
  isLoadingBranches: boolean = false;
  isLoadingUsers: boolean = false;
  isLoadingIncentive: boolean = false;
  companyList: any[] = [];
  branchList: any[] = [];
  userList: any[] = [];
  incentiveForm: FormGroup;
  periods: any[] = [];
  months: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  incentiveId: string = '';
  incentiveType: number | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService,
    private fb: FormBuilder,
    public appService: AppService,
    private cdr: ChangeDetectorRef
  ) {
    this.incentiveForm = this.fb.group({
      incentiveName: ['', [Validators.required, Validators.maxLength(40)]],
      incentiveType: ['', Validators.required],
      incentiveCompanyId: ['', Validators.required],
      incentiveCompany: [''],
      incentiveBranchId: [''],
      incentiveBranch: [''],
      incentiveCurrentYear: [new Date().getFullYear(), Validators.required],
      incentiveTargetParams: [[], Validators.required],
      incentiveWeightageParams: [[]],
      incentiveTargetType: ['', Validators.required],
      incentivePeriods: this.fb.array([]),
      incentiveUserId: [''],
      incentiveCreatedBy: [''],
      incentiveCreatedOn: [''],
      incentiveDeleteFlag: [''],
      incentiveMasterId: [''],
    });
    this.incentiveForm.get('incentiveType')?.valueChanges.subscribe(value => {
      const branchControl = this.incentiveForm.get('incentiveBranchId');
      const userControl = this.incentiveForm.get('incentiveUserId');
      const weightageParamsControl = this.incentiveForm.get('incentiveWeightageParams');
      if (value === '1') {
        branchControl?.setValidators([Validators.required]);
        weightageParamsControl?.setValidators([Validators.required]);
      } else if (value === '2') {
        userControl?.setValidators([Validators.required]);
        weightageParamsControl?.clearValidators();
        branchControl?.clearValidators();
      }
      else {
        branchControl?.clearValidators();
        userControl?.clearValidators();
        weightageParamsControl?.setValidators([Validators.required]);
      }
      branchControl?.updateValueAndValidity({ emitEvent: false });
      userControl?.updateValueAndValidity({ emitEvent: false });
      weightageParamsControl?.updateValueAndValidity({ emitEvent: false });
      this.cdr.detectChanges();
    });
  }

  ngOnInit(): void {
    this.getAllCompanyList();
    this.getUserList();
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['incentiveId']), environment.secret_key);
      this.incentiveId = bytes.toString(CryptoJS.enc.Utf8);
      this.incentiveType = Number(params['incentiveType']);
      if (this.incentiveId) {
        this.loadIncentiveData(this.incentiveId, null);
      }
    });
  }

  get periodsArray(): FormArray {
    return this.incentiveForm.get('incentivePeriods') as FormArray;
  }

  getYearOptions(): number[] {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 12 }, (_, i) => currentYear + i);
  }

  onYearChange(event: any): void {
    this.loadIncentiveData(this.incentiveId, this.incentiveForm.get('incentiveUserId')?.value);
  }

  onUserChange(event: any): void {
    console.log('User changed:', event);
    this.loadIncentiveData(this.incentiveId, event.userId);
  }

  loadIncentiveData(id: string, userId: any): void {
    this.isLoadingIncentive = true;
    this.service.getIncentiveDetailsByIdV2({ "incentiveId": id, "incentiveYear": this.incentiveForm.get('incentiveCurrentYear')?.value, 'incentiveUser': userId }).pipe(
      catchError(error => {
        this.showError('Failed to load incentive data');
        this.isLoadingIncentive = false;
        this.cdr.markForCheck();
        return throwError(() => error);
      })
    ).subscribe((rData: any) => {
      if (rData.status === 'Success' && rData.data) {
        this.populateForm(rData.data);
      } else if (rData.status === 'NOT_FOUND' && !rData.data) {
        this.periodsArray.clear();
        this.periods = [];
        this.emptyPeriods();
        this.cdr.markForCheck();
      }
      this.isLoadingIncentive = false;
      this.cdr.markForCheck();
    });
  }

  populateForm(data: any): void {
    const targetParams = Array.from(
      new Set(
        data.incentivePeriods
          .flatMap((period: any) => period.inmpTarget.map((target: any) => target.inmmtFactorType))
          .filter((value: any) => value !== undefined && value !== null)
      )
    );
    const weightageParams = Array.from(
      new Set(
        data.incentivePeriods
          .flatMap((period: any) => period.inmpWeightage.map((weight: any) => weight.inmdwDistributionFactor))
          .filter((value: any) => value !== undefined && value !== null)
      )
    );

    this.incentiveForm.patchValue({
      incentiveName: data.incentiveName,
      incentiveType: data.incentiveType.toString(),
      incentiveCompanyId: data.incentiveCompanyId,
      incentiveCompany: data.incentiveCompany,
      incentiveBranchId: data.incentiveBranchId,
      incentiveBranch: data.incentiveBranch,
      incentiveTargetParams: targetParams,
      incentiveWeightageParams: weightageParams,
      incentiveUserId: data.incentiveUserId || '',
      incentiveCreatedBy: data.incentiveCreatedBy,
      incentiveCreatedOn: data.incentiveCreatedOn,
      incentiveDeleteFlag: data.incentiveDeleteFlag,
      incentiveMasterId: data.incentiveMasterId,
      incentiveTargetType: data.incentiveTargetType
    });

    this.periodsArray.clear();
    this.periods = data.incentivePeriods || [];
    this.periods.forEach((period: any) => {
      const periodGroup = this.fb.group({
        inmpYear: [period.inmpYear],
        inmpMonth: [period.inmpMonth],
        inmpCreatedBy: [period.inmpCreatedBy],
        inmpCreatedOn: [period.inmpCreatedOn],
        inmpDeleteFlag: [period.inmpDeleteFlag],
        inmpId: [period.inmpId],
        inmpTarget: this.fb.array([]),
        inmpWeightage: this.fb.array([]),
        inmpUser: [period.inmpUser]
      });

      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      period.inmpTarget.forEach((target: any) => {
        const targetGroup = this.fb.group({
          inmmtFactorType: [target.inmmtFactorType],
          inmmtFactorTarget: [target.inmmtFactorTarget],
          inmmtMandatoryFlag: [target.inmmtMandatoryFlag || false], // Default to false if not present
          inmmtDistributiomType: [target.inmmtDistributiomType],
          inmmtDistribution: this.fb.array([]),
          inmmtCreatedBy: [target.inmmtCreatedBy],
          inmmtCreatedOn: [target.inmmtCreatedOn],
          inmmtDeleteFlag: [target.inmmtDeleteFlag],
          inmmtId: [target.inmmtId]
        });
        const distArray = targetGroup.get('inmmtDistribution') as FormArray;
        target.inmmtDistribution.forEach((dist: any) => {
          distArray.push(this.fb.group({
            inmDistributionAchived: [dist.inmDistributionAchived],
            inmDistributionAmount: [dist.inmDistributionAmount],
            inmDistributionCreatedBy: [dist.inmDistributionCreatedBy],
            inmDistributionCreatedOn: [dist.inmDistributionCreatedOn],
            inmDistributionDeleteFlag: [dist.inmDistributionDeleteFlag],
            inmDistributionId: [dist.inmDistributionId]
          }));
        });
        targetArray.push(targetGroup);
      });

      const weightageArray = periodGroup.get('inmpWeightage') as FormArray;
      period.inmpWeightage.forEach((weight: any) => {
        weightageArray.push(this.fb.group({
          inmdwDistributionFactor: [weight.inmdwDistributionFactor],
          inmdwFactorWeightage: [weight.inmdwFactorWeightage],
          inmdwCreatedBy: [weight.inmdwCreatedBy],
          inmdwCreatedOn: [weight.inmdwCreatedOn],
          inmdwDeleteFlag: [weight.inmdwDeleteFlag],
          inmdwId: [weight.inmdwId]
        }));
      });
      this.periodsArray.push(periodGroup);
    });

    this.cdr.markForCheck();
  }

  updateTargetAndWeightage(): void {
    const targetParams = this.incentiveForm.get('incentiveTargetParams')?.value || [];
    const weightageParams = this.incentiveForm.get('incentiveWeightageParams')?.value || [];

    this.periodsArray.controls.forEach((periodControl, index) => {
      const periodGroup = periodControl as FormGroup;
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      const weightageArray = periodGroup.get('inmpWeightage') as FormArray;

      if (targetArray.length === 0 || !this.periods[index].inmpTarget.every((target: any) =>
        targetParams.includes(target.inmmtFactorType))) {
        targetArray.clear();
        const newTargets = targetParams.map((element: any) => {
          const existingTarget = this.periods[index].inmpTarget.find(
            (t: any) => t.inmmtFactorType === element
          ) || {
            inmmtFactorType: element,
            inmmtFactorTarget: 0,
            inmmtDistributiomType: 0,
            inmmtMandatoryFlag: false,
            inmmtDistribution: [{ inmDistributionAchived: 80, inmDistributionAmount: 0 }]
          };
          return existingTarget;
        });
        newTargets.forEach((target: any) => {
          const targetGroup = this.fb.group({
            inmmtFactorType: [target.inmmtFactorType],
            inmmtFactorTarget: [target.inmmtFactorTarget],
            inmmtDistributiomType: [target.inmmtDistributionType],
            inmmtMandatoryFlag: [target.inmmtMandatoryFlag || false],
            inmmtDistribution: this.fb.array([])
          });
          const distArray = targetGroup.get('inmmtDistribution') as FormArray;
          target.inmmtDistribution.forEach((dist: any) => {
            distArray.push(this.fb.group({
              inmDistributionAchived: [dist.inmDistributionAchived],
              inmDistributionAmount: [dist.inmDistributionAmount]
            }));
          });
          targetArray.push(targetGroup);
        });
        this.periods[index].inmpTarget = newTargets;
      }

      if (weightageArray.length === 0 || !this.periods[index].inmpWeightage.every((weight: any) =>
        weightageParams.includes(weight.inmdwDistributionFactor))) {
        weightageArray.clear();
        const newWeightages = weightageParams.map((element: any) => {
          const existingWeight = this.periods[index].inmpWeightage.find(
            (w: any) => w.inmdwDistributionFactor === element
          ) || {
            inmdwDistributionFactor: element,
            inmdwFactorWeightage: 0
          };
          return existingWeight;
        });
        newWeightages.forEach((weight: any) => {
          weightageArray.push(this.fb.group({
            inmdwDistributionFactor: [weight.inmdwDistributionFactor],
            inmdwFactorWeightage: [weight.inmdwFactorWeightage]
          }));
        });
        this.periods[index].inmpWeightage = newWeightages;
      }
    });

    this.cdr.markForCheck();
  }

  emptyPeriods(): void {
    const year = this.incentiveForm.get('incentiveCurrentYear')?.value || new Date().getFullYear();
    this.periodsArray.clear();
    this.periods = Array(12).fill(0).map((_, index) => {
      const periodGroup = this.fb.group({
        inmpYear: [year],
        inmpMonth: [index + 1],
        inmpTarget: this.fb.array([]),
        inmpWeightage: this.fb.array([])
      });
      this.periodsArray.push(periodGroup);
      return {
        inmpYear: year,
        inmpMonth: index + 1,
        inmpTarget: [],
        inmpWeightage: []
      };
    });
    this.updateTargetAndWeightage();
    this.cdr.markForCheck();
  }

  emptyTargetAndWeightage(): void {
    const targetParams = this.incentiveForm.get('incentiveTargetParams')?.value || [];
    const weightageParams = this.incentiveForm.get('incentiveWeightageParams')?.value || [];

    const newTargets = targetParams.length > 0 ? targetParams.map((element: any) => ({
      inmmtFactorType: element,
      inmmtFactorTarget: 0,
      inmmtMandatoryFlag: false,
      inmmtDistribution: [{ inmDistributionAchived: 80, inmDistributionAmount: 0 }]
    })) : [];

    const newWeightages = weightageParams.length > 0 ? weightageParams.map((element: any) => ({
      inmdwDistributionFactor: element,
      inmdwFactorWeightage: 0
    })) : [];

    this.periodsArray.controls.forEach((periodControl, index) => {
      const periodGroup = periodControl as FormGroup;
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      const weightageArray = periodGroup.get('inmpWeightage') as FormArray;

      targetArray.clear();
      newTargets.forEach((target: any) => {
        const targetGroup = this.fb.group({
          inmmtFactorType: [target.inmmtFactorType],
          inmmtFactorTarget: [target.inmmtFactorTarget],
          inmmtMandatoryFlag: [target.inmmtMandatoryFlag],
          inmmtDistribution: this.fb.array([])
        });
        const distArray = targetGroup.get('inmmtDistribution') as FormArray;
        target.inmmtDistribution.forEach((dist: any) => {
          distArray.push(this.fb.group({
            inmDistributionAchived: [dist.inmDistributionAchived],
            inmDistributionAmount: [dist.inmDistributionAmount]
          }));
        });
        targetArray.push(targetGroup);
      });

      weightageArray.clear();
      newWeightages.forEach((weight: any) => {
        weightageArray.push(this.fb.group({
          inmdwDistributionFactor: [weight.inmdwDistributionFactor],
          inmdwFactorWeightage: [weight.inmdwFactorWeightage]
        }));
      });
    });

    this.periods = this.periods.map((period: any, index: number) => ({
      ...period,
      inmpTarget: newTargets,
      inmpWeightage: newWeightages
    }));

    this.cdr.markForCheck();
  }

  getAllCompanyList() {
    this.isLoadingCompanies = true;
    this.service.getCompanyList().pipe(
      catchError(error => {
        this.showError('Failed to load companies');
        this.isLoadingCompanies = false;
        this.cdr.markForCheck();
        return throwError(() => error);
      })
    ).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.companyList = rData.data;
      }
      this.isLoadingCompanies = false;
      this.cdr.markForCheck();
    });
  }

  getUserList() {
    this.isLoadingUsers = true;
    this.service.get_user_list().pipe(
      catchError(error => {
        this.showError('Failed to load users');
        this.isLoadingUsers = false;
        this.cdr.markForCheck();
        return throwError(() => error);
      })
    ).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
      }
      this.isLoadingUsers = false;
      this.cdr.markForCheck();
    });
  }

  onTargetParamChange(event: any[]) {
    this.incentiveForm.get('incentiveTargetParams')?.setValue(event);

    const newTargets = event.length > 0 ? event.map(element => {
      const existingTarget = this.periodsArray.controls.some((periodControl, index) =>
        this.periods[index].inmpTarget.some((t: any) => t.inmmtFactorType === element)
      ) ? this.periods[0].inmpTarget.find((t: any) => t.inmmtFactorType === element) : {
        inmmtFactorType: element,
        inmmtFactorTarget: 0,
        inmmtMandatoryFlag: false,
        inmmtDistribution: [{ inmDistributionAchived: 80, inmDistributionAmount: 0 }]
      };
      return existingTarget;
    }) : [];

    this.periodsArray.controls.forEach((periodControl, index) => {
      const periodGroup = periodControl as FormGroup;
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      targetArray.clear();
      newTargets.forEach(target => {
        const targetGroup = this.fb.group({
          inmmtFactorType: [target.inmmtFactorType],
          inmmtFactorTarget: [target.inmmtFactorTarget],
          inmmtMandatoryFlag: [target.inmmtMandatoryFlag || false],
          inmmtDistribution: this.fb.array([])
        });
        const distArray = targetGroup.get('inmmtDistribution') as FormArray;
        target.inmmtDistribution.forEach((dist: any) => {
          distArray.push(this.fb.group({
            inmDistributionAchived: [dist.inmDistributionAchived],
            inmDistributionAmount: [dist.inmDistributionAmount]
          }));
        });
        targetArray.push(targetGroup);
      });
      this.periods[index].inmpTarget = newTargets;
    });

    this.cdr.markForCheck();
  }

  onWeightageParamChange(event: any[]) {
    this.incentiveForm.get('incentiveWeightageParams')?.setValue(event);

    const newWeightages = event.length > 0 ? event.map(element => {
      const existingWeight = this.periodsArray.controls.some((periodControl, index) =>
        this.periods[index].inmpWeightage.some((w: any) => w.inmdwDistributionFactor === element)
      ) ? this.periods[0].inmpWeightage.find((w: any) => w.inmdwDistributionFactor === element) : {
        inmdwDistributionFactor: element,
        inmdwFactorWeightage: 0
      };
      return existingWeight;
    }) : [];

    this.periodsArray.controls.forEach((periodControl, index) => {
      const periodGroup = periodControl as FormGroup;
      const weightageArray = periodGroup.get('inmpWeightage') as FormArray;
      weightageArray.clear();
      newWeightages.forEach(weight => {
        weightageArray.push(this.fb.group({
          inmdwDistributionFactor: [weight.inmdwDistributionFactor],
          inmdwFactorWeightage: [weight.inmdwFactorWeightage]
        }));
      });
      this.periods[index].inmpWeightage = newWeightages;
    });

    this.cdr.markForCheck();
  }

  addFactor(periodIndex: number, targetIndex: number) {
    const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
    if (periodGroup) {
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (targetArray && targetArray.length > targetIndex) {
        const targetGroup = targetArray.at(targetIndex) as FormGroup;
        if (targetGroup) {
          const distributionArray = targetGroup.get('inmmtDistribution') as FormArray;
          if (distributionArray) {
            const newDist = this.fb.group({
              inmDistributionAchived: [0],
              inmDistributionAmount: [0]
            });
            distributionArray.push(newDist);
          }
        }
      }
    }

    if (this.periods[periodIndex] &&
      this.periods[periodIndex].inmpTarget &&
      this.periods[periodIndex].inmpTarget[targetIndex] &&
      this.periods[periodIndex].inmpTarget[targetIndex].inmmtDistribution) {
      this.periods[periodIndex].inmpTarget[targetIndex].inmmtDistribution.push({
        inmDistributionAchived: 0,
        inmDistributionAmount: 0
      });
    }

    this.cdr.markForCheck();
  }

  getTargetControl(periodIndex: number, targetIndex: number): FormControl {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return new FormControl('');
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (!targetArray || targetArray.length <= targetIndex) return new FormControl('');
      const targetGroup = targetArray.at(targetIndex) as FormGroup;
      if (!targetGroup) return new FormControl('');
      const control = targetGroup.get('inmmtFactorTarget');
      return control as FormControl || new FormControl('');
    } catch (error) {
      console.error('Error getting target control:', error);
      return new FormControl('');
    }
  }

  getMandatoryFlagControl(periodIndex: number, targetIndex: number): FormControl {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return new FormControl(false);
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (!targetArray || targetArray.length <= targetIndex) return new FormControl(false);
      const targetGroup = targetArray.at(targetIndex) as FormGroup;
      if (!targetGroup) return new FormControl(false);
      const control = targetGroup.get('inmmtMandatoryFlag');
      return control as FormControl || new FormControl(false);
    } catch (error) {
      console.error('Error getting mandatory flag control:', error);
      return new FormControl(false);
    }
  }

  getDistributionAchievedControl(periodIndex: number, targetIndex: number, distIndex: number): FormControl {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return new FormControl('');
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (!targetArray || targetArray.length <= targetIndex) return new FormControl('');
      const targetGroup = targetArray.at(targetIndex) as FormGroup;
      if (!targetGroup) return new FormControl('');
      const distributionArray = targetGroup.get('inmmtDistribution') as FormArray;
      if (!distributionArray || distributionArray.length <= distIndex) return new FormControl('');
      const distGroup = distributionArray.at(distIndex) as FormGroup;
      if (!distGroup) return new FormControl('');
      const control = distGroup.get('inmDistributionAchived');
      return control as FormControl || new FormControl('');
    } catch (error) {
      console.error('Error getting distribution achieved control:', error);
      return new FormControl('');
    }
  }

  getDistributionAmountControl(periodIndex: number, targetIndex: number, distIndex: number): FormControl {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return new FormControl('');
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (!targetArray || targetArray.length <= targetIndex) return new FormControl('');
      const targetGroup = targetArray.at(targetIndex) as FormGroup;
      if (!targetGroup) return new FormControl('');
      const distributionArray = targetGroup.get('inmmtDistribution') as FormArray;
      if (!distributionArray || distributionArray.length <= distIndex) return new FormControl('');
      const distGroup = distributionArray.at(distIndex) as FormGroup;
      if (!distGroup) return new FormControl('');
      const control = distGroup.get('inmDistributionAmount');
      return control as FormControl || new FormControl('');
    } catch (error) {
      console.error('Error getting distribution amount control:', error);
      return new FormControl('');
    }
  }

  getWeightageControl(periodIndex: number, weightIndex: number): FormControl {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return new FormControl('');
      const weightageArray = periodGroup.get('inmpWeightage') as FormArray;
      if (!weightageArray || weightageArray.length <= weightIndex) return new FormControl('');
      const weightGroup = weightageArray.at(weightIndex) as FormGroup;
      if (!weightGroup) return new FormControl('');
      const control = weightGroup.get('inmdwFactorWeightage');
      return control as FormControl || new FormControl('');
    } catch (error) {
      console.error('Error getting weightage control:', error);
      return new FormControl('');
    }
  }

  hasDistributionControl(periodIndex: number, targetIndex: number, distIndex: number): boolean {
    try {
      const periodGroup = this.periodsArray.at(periodIndex) as FormGroup;
      if (!periodGroup) return false;
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      if (!targetArray || targetArray.length <= targetIndex) return false;
      const targetGroup = targetArray.at(targetIndex) as FormGroup;
      if (!targetGroup) return false;
      const distributionArray = targetGroup.get('inmmtDistribution') as FormArray;
      if (!distributionArray || distributionArray.length <= distIndex) return false;
      const distGroup = distributionArray.at(distIndex) as FormGroup;
      return !!distGroup;
    } catch (error) {
      console.error('Error checking distribution control:', error);
      return false;
    }
  }

  showError(message: string) {
    console.error(message);
  }

  trackByPeriod(index: number, period: any): number {
    return period.inmpMonth;
  }

  trackByTarget(index: number): number {
    return index;
  }

  trackByWeightage(index: number): number {
    return index;
  }

  trackByDistribution(index: number): number {
    return index;
  }

  saveIncentiveMethod() {
    if (this.incentiveForm.invalid) {
      this.incentiveForm.markAllAsTouched();
      this.cdr.markForCheck();
      this.appService.createToast('Please fill in all required fields', 'error');
      return;
    } else {
      console.log('Incentive Form Data:', this.incentiveForm.value);
      this.service.updateIncentiveMasterV2(this.incentiveForm.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Incentive Updated Successfully', 'success');
          this.router.navigate(['/access-module/settings/incentive-settings']);
        } else {
          this.appService.createToast('Failed to update incentive', 'error');
        }
      });

    }
  }
}