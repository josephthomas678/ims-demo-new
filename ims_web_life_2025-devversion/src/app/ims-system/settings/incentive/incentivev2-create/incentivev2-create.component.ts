import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { catchError, throwError } from 'rxjs';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-incentivev2-create',
  templateUrl: './incentivev2-create.component.html',
  styleUrls: ['./incentivev2-create.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Incentivev2CreateComponent implements OnInit {
  isLoadingCompanies: boolean = false;
  isLoadingBranches: boolean = false;
  isLoadingUsers: boolean = false;
  companyList: any[] = [];
  branchList: any[] = [];
  userList: any[] = [];
  incentiveForm: FormGroup;
  periods: any[] = [];
  months: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  constructor(
    private router: Router,
    private service: PostAuthService,
    private fb: FormBuilder,
    public appService: AppService,
    private cdr: ChangeDetectorRef
  ) {
    this.incentiveForm = this.fb.group({
      incentiveName: ['', [Validators.required, Validators.maxLength(40)]],
      incentiveType: ['', Validators.required],
      incentiveCategory: ['', Validators.required],
      incentiveCompanyId: ['', Validators.required],
      incentiveBranchId: [''],
      incentiveCurrentYear: [new Date().getFullYear(), Validators.required],
      incentiveTargetParams: [[], Validators.required],
      incentiveWeightageParams: [[]],
      incentiveTargetType: ['', Validators.required],
      incentivePeriods: this.fb.array([]),
      incentiveUserId: ['']
    });
    this.incentiveForm.get('incentiveType')?.valueChanges.subscribe(value => {
      const branchControl = this.incentiveForm.get('incentiveBranchId');
      const userControl = this.incentiveForm.get('incentiveUserId');
      const weightageParamsControl = this.incentiveForm.get('incentiveWeightageParams');
      if (value === '1') {
        branchControl?.setValidators([Validators.required]);
        weightageParamsControl?.setValidators([Validators.required]);
      }else if (value === '2') {

    // Individual wise only
    userControl?.setValidators([
        Validators.required
    ]);

    branchControl?.clearValidators();

    if (
      this.incentiveForm
        .get('incentiveCategory')
        ?.value == '1'
    ) {
      weightageParamsControl
        ?.clearValidators();
    }
}
else {

    // Company wise / Branch wise

    userControl?.clearValidators();

    if (value === '1') {
        branchControl?.setValidators([
            Validators.required
        ]);
    } else {
        branchControl?.clearValidators();
    }

    // Driver incentive no weightage
    if (
      this.incentiveForm
        .get('incentiveCategory')
        ?.value == '1'
    ) {

        weightageParamsControl
            ?.clearValidators();

    } else {

        weightageParamsControl
            ?.setValidators([
                Validators.required
            ]);
    }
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
    this.updatePeriods();
    this.incentiveForm.get('incentiveCurrentYear')?.valueChanges.subscribe(() => {
      this.updatePeriods();
      this.cdr.markForCheck();
    });
    this.incentiveForm.get('incentiveType')?.valueChanges.subscribe(() => {
      this.incentiveForm.get('incentiveUserId')?.updateValueAndValidity();
      this.cdr.markForCheck();
    });
  }

  get periodsArray(): FormArray {
    return this.incentiveForm.get('incentivePeriods') as FormArray;
  }

  getYearOptions(): number[] {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 12 }, (_, i) => currentYear + i);
  }

  userIdValidator(form: FormGroup): null {
    const incentiveType = form.get('incentiveType')?.value;
    const incentiveUserIdControl = form.get('incentiveUserId');
    const incentiveBranchIdControl = form.get('incentiveBranchId');

    incentiveUserIdControl?.setErrors(null);
    incentiveBranchIdControl?.setErrors(null);

    if (incentiveType === '2' && !incentiveUserIdControl?.value) {
      incentiveUserIdControl?.setValidators([Validators.required]);
    }

    if (incentiveType === '1' && !incentiveBranchIdControl?.value) {
      incentiveBranchIdControl?.setValidators([Validators.required]);
    }

    return null;
  }

  updatePeriods(): void {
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
        inmpMandatoryFlag: false,
        inmpTarget: [],
        inmpWeightage: []
      };
    });
    this.updateTargetAndWeightage();
    this.cdr.markForCheck();
  }

  updateTargetAndWeightage(): void {
    const targetParams = this.incentiveForm.get('incentiveTargetParams')?.value || [];
    const weightageParams = this.incentiveForm.get('incentiveWeightageParams')?.value || [];

    const newTargets = targetParams.length > 0 ? targetParams.map((element: any) => ({
      inmmtFactorType: element,
      inmmtFactorTarget: 0,
      inmmtMandatoryFlag: [false],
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
        if (this.companyList.length > 0) {
          this.incentiveForm.patchValue({ incentiveCompanyId: this.companyList[0].companyId });
          this.onCompanyChange(this.companyList[0].companyId);
        }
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

  onCompanyChange(companyId: any) {
    this.incentiveForm.patchValue({ incentiveBranchId: '' });
    this.branchList = [];
    if (companyId) {
      this.isLoadingBranches = true;
      this.service.getBranchListByCompany({ companyId }).pipe(
        catchError(error => {
          this.showError('Failed to load branches');
          this.isLoadingBranches = false;
          this.cdr.markForCheck();
          return throwError(() => error);
        })
      ).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.branchList = rData.data;
        }
        this.isLoadingBranches = false;
        this.cdr.markForCheck();
      });
    }
  }

  onTargetParamChange(event: any[]) {
    console.log("-----------event--------",event);
    this.incentiveForm.get('incentiveTargetParams')?.setValue(event);

    const newTargets = event.length > 0 ? event.map(element => ({
      inmmtFactorType: element,
      inmmtFactorTarget: 0,
      inmmtMandatoryFlag: false,
      inmmtDistribution: [{ inmDistributionAchived: 80, inmDistributionAmount: 0 }]
    })) : [];

    this.periodsArray.controls.forEach((periodControl, index) => {
      const periodGroup = periodControl as FormGroup;
      const targetArray = periodGroup.get('inmpTarget') as FormArray;
      targetArray.clear();
      newTargets.forEach(target => {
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
    });

    this.periods = this.periods.map((period: any, index: number) => ({
      ...period,
      inmpTarget: newTargets
    }));

    this.cdr.markForCheck();
  }

  onWeightageParamChange(event: any[]) {
    this.incentiveForm.get('incentiveWeightageParams')?.setValue(event);

    const newWeightages = event.length > 0 ? event.map(element => ({
      inmdwDistributionFactor: element,
      inmdwFactorWeightage: 0
    })) : [];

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
    });

    this.periods = this.periods.map((period: any, index: number) => ({
      ...period,
      inmpWeightage: newWeightages
    }));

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

      // 🔍 Log invalid controls
      const invalidControls = [];
      const controls = this.incentiveForm.controls;

      for (const name in controls) {
        if (controls[name].invalid) {
          invalidControls.push({
            field: name,
            value: controls[name].value,
            errors: controls[name].errors
          });
        }
      }

      console.log('Invalid controls:', invalidControls);

      return;
    } else {
      console.log('Incentive Form Data:', this.incentiveForm.value);
      this.service.saveIncentiveMasterV2(this.incentiveForm.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Incentive Saved Successfully', 'success');
          this.router.navigate(['/access-module/settings/incentive-settings']);
        } else {
          this.appService.createToast('Failed to save incentive', 'error');
        }
      });
    }

  }

  onIncentiveTypeChange(event: any) {
    if (event == '2') {
      this.periodsArray.controls.forEach((periodControl, index) => {
        const periodGroup = periodControl as FormGroup;
        const weightageArray = periodGroup.get('inmpWeightage') as FormArray;
        weightageArray.clear();
      });
      this.incentiveForm.get('incentiveWeightageParams')?.setValue([]);
    }
    this.cdr.markForCheck();
  }

  onCategoryChange(category: any) {
  const weightageControl =
    this.incentiveForm.get(
      'incentiveWeightageParams'
    );
  this.incentiveForm.patchValue({
    incentiveTargetParams: [],
    incentiveWeightageParams: []
  });

  this.periodsArray.controls.forEach((periodControl) => {

    const periodGroup = periodControl as FormGroup;

    const targetArray =
      periodGroup.get('inmpTarget') as FormArray;

    const weightageArray =
      periodGroup.get('inmpWeightage') as FormArray;

    targetArray.clear();
    weightageArray.clear();
  });

  // Driver incentive
  if (category == '1') {
    weightageControl?.clearValidators();

    weightageControl?.setErrors(null);

    weightageControl?.updateValueAndValidity();
    this.incentiveForm.patchValue({
      incentiveType: '0', // Individual Wise
      incentiveTargetParams: ['2'],
      incentiveWeightageParams: []
    });

    this.onTargetParamChange(['2']);
  }else {

    weightageControl?.setValidators([
      Validators.required
    ]);

    weightageControl?.updateValueAndValidity();
  }

  this.cdr.markForCheck();
}
}