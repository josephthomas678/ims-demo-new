import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
    selector: 'app-daily-risk-items-settings',
    templateUrl: './daily-risk-items-settings.component.html',
    styleUrls: ['./daily-risk-items-settings.component.css'],
})
export class DailyRiskItemsSettingsComponent {
    settings = {
        core: { enabled: true, price: 100 },
        controlled: { enabled: true, price: 50 },
        atRisk: { enabled: true, price: 75 },
        highRisk: { enabled: false },
        newStock: { enabled: false },

        toEmails: '',
        ccEmails: '',

        sendDaily: true,
        sendTime: '08:00',
    };
    risksettingsnofdays:any;
    risksettingsMaxnofdays:any;
    risksettingsMinnofdays:any;
    categories: any[] = [];
    riskSettingsParams!: FormGroup;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    companyList: any[] = [];
    allcompanyList: any[] = [];
    constructor(public fb: FormBuilder, private service: PostAuthService, public appService: AppService, private router: Router) {
        this.riskSettingsParams = this.fb.group({
            risksettingsId: [''],
            risksettingsCompany: [Object],
            risksettingsIscoreEnabled: [false, Validators.required],
            risksettingsCoreminprice: [null, Validators.required],
            risksettingsIscontrolledEnabled: [false, Validators.required],
            risksettingscontrolledminprice: [null, Validators.required],
            risksettingsIsatRiskEnabled: [false, Validators.required],
            risksettingsatriskminprice: [null, Validators.required],
            risksettingsIshighRiskEnabled: [false, Validators.required],
            risksettingshighriskminprice: [null, Validators.required],
            risksettingsIsnewEnabled: [false, Validators.required],
            risksettingsnewminprice: [null, Validators.required],
            risksettingsnofdays: [0, Validators.required],
            risksettingsMaxnofdays:[0, Validators.required],
            risksettingsMinnofdays:[0, Validators.required]
        });
        this.getAllCompanyList();
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.onCompanyChange(this.selectedCompanyId);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.onCompanyChange(this.selectedCompanyId);
        } else {
        }
    }
    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allcompanyList = rData.data.organisationCompanys;
            }
        });
    }
    onCompanyChange(event: any) {
        if (event) {
            this.riskSettingsParams.patchValue({
                risksettingsCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.getRiskSettingsData(event);
        }
    }
    getRiskSettingsData(companyId: any) {
        this.service.RiskSettingsByCompany({ companyId: companyId }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                const data = rData.data;
                this.risksettingsnofdays = rData.data.risksettingsnofdays;
                this.risksettingsMaxnofdays = rData.data.risksettingsMaxnofdays;
                this.risksettingsMinnofdays = rData.data.risksettingsMinnofdays;
                  this.riskSettingsParams.patchValue({
                    risksettingsId:rData.data.risksettingsId,
                    risksettingsCompany:rData.data.risksettingsCompany,
                    risksettingsIscoreEnabled:rData.data.risksettingsIscoreEnabled==true?1:0,
                    risksettingsCoreminprice:rData.data.risksettingsCoreminprice,
                    risksettingsIscontrolledEnabled:rData.data.risksettingsIscontrolledEnabled==true?1:0,
                    risksettingscontrolledminprice:rData.data.risksettingscontrolledminprice,
                    risksettingsIsatRiskEnabled:rData.data.risksettingsIsatRiskEnabled==true?1:0,
                    risksettingsatriskminprice:rData.data.risksettingsatriskminprice,
                    risksettingsIshighRiskEnabled:rData.data.risksettingsIshighRiskEnabled==true?1:0,
                    risksettingshighriskminprice:rData.data.risksettingshighriskminprice,
                    risksettingsIsnewEnabled:rData.data.risksettingsIsnewEnabled==true?1:0,
                    risksettingsnewminprice:rData.data.risksettingsnewminprice,
                    risksettingsnofdays:rData.data.risksettingsnofdays,
                    risksettingsMaxnofdays:rData.data.risksettingsMaxnofdays,
                    risksettingsMinnofdays:rData.data.risksettingsMinnofdays
                  });
                // Map backend → UI model
                this.categories = [
                    {
                        key: 'core',
                        label: 'Core Stock',
                        desc: 'Fast moving',
                        color: 'bg-green-500',
                        enabled: data.risksettingsIscoreEnabled == true,
                        price: data.risksettingsCoreminprice || 0,
                    },
                    {
                        key: 'controlled',
                        label: 'Controlled',
                        desc: 'Needs monitoring',
                        color: 'bg-blue-500',
                        enabled: data.risksettingsIscontrolledEnabled == true,
                        price: data.risksettingscontrolledminprice || 0,
                    },
                    {
                        key: 'atRisk',
                        label: 'At-Risk',
                        desc: 'Slow moving',
                        color: 'bg-yellow-500',
                        enabled: data.risksettingsIsatRiskEnabled == true,
                        price: data.risksettingsatriskminprice || 0,
                    },
                    {
                        key: 'highRisk',
                        label: 'High Risk',
                        desc: 'No movement',
                        color: 'bg-red-500',
                        enabled: data.risksettingsIshighRiskEnabled == true,
                        price: data.risksettingshighriskminprice || 0,
                    },
                    {
                        key: 'newStock',
                        label: 'New',
                        desc: 'Recently added',
                        color: 'bg-purple-500',
                        enabled: data.risksettingsIsnewEnabled == true,
                        price: data.risksettingsnewminprice || 0,
                    },
                ];
                
            }
        });
    }
    getSelectedCount() {
        return this.categories.filter((c) => c.enabled).length;
    }

    // Email logic
    toEmails: string[] = [];
    ccEmails: string[] = [];
    emailInput = '';

    addEmail(type: 'to' | 'cc') {
        const email = this.emailInput.trim();
        if (!email) return;

        if (type === 'to') this.toEmails.push(email);
        else this.ccEmails.push(email);

        this.emailInput = '';
    }

    removeEmail(index: number, type: 'to' | 'cc') {
        if (type === 'to') this.toEmails.splice(index, 1);
        else this.ccEmails.splice(index, 1);
    }

    // Schedule
    sendDaily = true;
    sendTime = '08:00';

    updateRiskItemsettings() {
        this.riskSettingsParams.patchValue({
            risksettingsIscoreEnabled: this.getCategory('core').enabled,
            risksettingsCoreminprice: this.getCategory('core').price,
            risksettingsIscontrolledEnabled: this.getCategory('controlled').enabled,
            risksettingscontrolledminprice: this.getCategory('controlled').price,
            risksettingsIsatRiskEnabled: this.getCategory('atRisk').enabled,
            risksettingsatriskminprice: this.getCategory('atRisk').price,
            risksettingsIshighRiskEnabled: this.getCategory('highRisk').enabled,
            risksettingshighriskminprice: this.getCategory('highRisk').price,
            risksettingsIsnewEnabled: this.getCategory('newStock').enabled,
            risksettingsnewminprice: this.getCategory('newStock').price,
            risksettingsnofdays:this.risksettingsnofdays,
            risksettingsMaxnofdays:this.risksettingsMaxnofdays,
            risksettingsMinnofdays:this.risksettingsMinnofdays
        });
        this.service.updateRiskSettings(this.riskSettingsParams.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {

              this.appService.createToast('Risk Item Settings updated Successfully!!', 'success');
              this.router.navigate(['/access-module/settings/general-settings'])
            }
        });

    }
    getCategory(key: string) {
  return this.categories.find(c => c.key === key);
}
}
