import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-organization-settings',
  templateUrl: './organization-settings.component.html',
  styleUrls: ['./organization-settings.component.css']
})
export class OrganizationSettingsComponent implements OnInit {

  @ViewChild('editOrganizationModal') editOrganizationModal!: ModalComponent;
  tab: string = 'organization';
  isLoading = true;
  company: string = "";
  orgEditParams!: FormGroup;
  organizationChart: any;
  organizationId: number = 0;
  organizationDetails: any[] = [];
  companyList: any[] = [];
  isSubmit = false;
  isSubmitForm = false;

  countryCodes = [
    { value: '93', label: '+93' },
    { value: '355', label: '+355' },
    { value: '213', label: '+213' },
    { value: '376', label: '+376' },
    { value: '244', label: '+244' },
    { value: '54', label: '+54' },
    { value: '374', label: '+374' },
    { value: '61', label: '+61' },
    { value: '43', label: '+43' },
    { value: '994', label: '+994' },
    { value: '1242', label: '+1-242' },
    { value: '973', label: '+973' },
    { value: '880', label: '+880' },
    { value: '1246', label: '+1-246' },
    { value: '375', label: '+375' },
    { value: '32', label: '+32' },
    { value: '501', label: '+501' },
    { value: '229', label: '+229' },
    { value: '975', label: '+975' },
    { value: '591', label: '+591' },
    { value: '387', label: '+387' },
    { value: '267', label: '+267' },
    { value: '55', label: '+55' },
    { value: '673', label: '+673' },
    { value: '359', label: '+359' },
    { value: '226', label: '+226' },
    { value: '257', label: '+257' },
    { value: '855', label: '+855' },
    { value: '237', label: '+237' },
    { value: '1', label: '+1' },
    { value: '56', label: '+56' },
    { value: '86', label: '+86' },
    { value: '57', label: '+57' },
    { value: '269', label: '+269' },
    { value: '506', label: '+506' },
    { value: '385', label: '+385' },
    { value: '53', label: '+53' },
    { value: '357', label: '+357' },
    { value: '420', label: '+420' },
    { value: '45', label: '+45' },
    { value: '253', label: '+253' },
    { value: '1809', label: '+1-809' },
    { value: '593', label: '+593' },
    { value: '20', label: '+20' },
    { value: '503', label: '+503' },
    { value: '372', label: '+372' },
    { value: '251', label: '+251' },
    { value: '679', label: '+679' },
    { value: '358', label: '+358' },
    { value: '33', label: '+33' },
    { value: '995', label: '+995' },
    { value: '49', label: '+49' },
    { value: '233', label: '+233' },
    { value: '30', label: '+30' },
    { value: '502', label: '+502' },
    { value: '504', label: '+504' },
    { value: '852', label: '+852' },
    { value: '36', label: '+36' },
    { value: '354', label: '+354' },
    { value: '91', label: '+91' },
    { value: '62', label: '+62' },
    { value: '98', label: '+98' },
    { value: '964', label: '+964' },
    { value: '353', label: '+353' },
    { value: '972', label: '+972' },
    { value: '39', label: '+39' },
    { value: '1876', label: '+1-876' },
    { value: '81', label: '+81' },
    { value: '962', label: '+962' },
    { value: '7', label: '+7' },
    { value: '254', label: '+254' },
    { value: '965', label: '+965' },
    { value: '996', label: '+996' },
    { value: '856', label: '+856' },
    { value: '371', label: '+371' },
    { value: '961', label: '+961' },
    { value: '266', label: '+266' },
    { value: '231', label: '+231' },
    { value: '218', label: '+218' },
    { value: '370', label: '+370' },
    { value: '352', label: '+352' },
    { value: '853', label: '+853' },
    { value: '261', label: '+261' },
    { value: '265', label: '+265' },
    { value: '60', label: '+60' },
    { value: '960', label: '+960' },
    { value: '223', label: '+223' },
    { value: '356', label: '+356' },
    { value: '222', label: '+222' },
    { value: '230', label: '+230' },
    { value: '52', label: '+52' },
    { value: '373', label: '+373' },
    { value: '377', label: '+377' },
    { value: '976', label: '+976' },
    { value: '382', label: '+382' },
    { value: '212', label: '+212' },
    { value: '258', label: '+258' },
    { value: '95', label: '+95' },
    { value: '264', label: '+264' },
    { value: '977', label: '+977' },
    { value: '31', label: '+31' },
    { value: '64', label: '+64' },
    { value: '505', label: '+505' },
    { value: '227', label: '+227' },
    { value: '234', label: '+234' },
    { value: '850', label: '+850' },
    { value: '389', label: '+389' },
    { value: '47', label: '+47' },
    { value: '968', label: '+968' },
    { value: '92', label: '+92' },
    { value: '507', label: '+507' },
    { value: '675', label: '+675' },
    { value: '595', label: '+595' },
    { value: '51', label: '+51' },
    { value: '63', label: '+63' },
    { value: '48', label: '+48' },
    { value: '351', label: '+351' },
    { value: '974', label: '+974' },
    { value: '40', label: '+40' },
    { value: '250', label: '+250' },
    { value: '966', label: '+966' },
    { value: '221', label: '+221' },
    { value: '381', label: '+381' },
    { value: '248', label: '+248' },
    { value: '65', label: '+65' },
    { value: '421', label: '+421' },
    { value: '386', label: '+386' },
    { value: '27', label: '+27' },
    { value: '82', label: '+82' },
    { value: '34', label: '+34' },
    { value: '94', label: '+94' },
    { value: '249', label: '+249' },
    { value: '46', label: '+46' },
    { value: '41', label: '+41' },
    { value: '963', label: '+963' },
    { value: '886', label: '+886' },
    { value: '992', label: '+992' },
    { value: '255', label: '+255' },
    { value: '66', label: '+66' },
    { value: '216', label: '+216' },
    { value: '90', label: '+90' },
    { value: '993', label: '+993' },
    { value: '256', label: '+256' },
    { value: '380', label: '+380' },
    { value: '971', label: '+971' },
    { value: '44', label: '+44' },
    { value: '598', label: '+598' },
    { value: '998', label: '+998' },
    { value: '379', label: '+379' },
    { value: '58', label: '+58' },
    { value: '84', label: '+84' },
    { value: '967', label: '+967' },
    { value: '260', label: '+260' },
    { value: '263', label: '+263' },
  ];

  formData = {
    documentUpload: null,
  }

  constructor(
    public fb: FormBuilder,
    public appService: AppService,
    private authService: PostAuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.orgEditParams = this.fb.group({
      organisationId: [''],
      organisationName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      organisationEstablishedOn: [''],
      organisationNofcompanies: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(5)]],
      organisationContactEmail: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      organisationCountryCode: [''],
      organisationWbCountryCode: [''],
      organisationContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      organisationWhatsapp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      organisationDescription: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      organisationLogo: [null, this.fileValidator.bind(this)],
      organisationFacebook: [''],
      organisationTwitter: [''],
      organisationLinkedin: ['']
    });
    this.initCharts();
  }

  ngOnInit(): void {
    this.initCharts();
    this.getAllOrganizationList();
  }

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  getMaxLength(): number {
    const countryCode = this.orgEditParams.get('organisationCountryCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  limitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.getMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
  }

  WAgetMaxLength(): number {
    const countryCode = this.orgEditParams.get('organisationWbCountryCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  WAlimitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.WAgetMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
  }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const file = control.value;
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5 MB
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  getAllOrganizationList() {
    this.authService.get_organization_details_for_org().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.orgEditParams = this.fb.group({
          organisationId: rData.data.organisationId,
          organisationName: rData.data.organisationName,
          organisationEstablishedOn: rData.data.organisationEstablishedOn,
          organisationNofcompanies: rData.data.organisationNofcompanies,
          organisationContactEmail: rData.data.organisationContactEmail,
          organisationCountryCode: rData.data.organisationCountryCode,
          organisationWbCountryCode: rData.data.organisationWbCountryCode,
          organisationContactNumber: rData.data.organisationContactNumber,
          organisationWhatsapp: rData.data.organisationWhatsapp,
          organisationDescription: rData.data.organisationDescription,
          organisationLogoUrl: rData.data.organisationLogoUrl ? rData.data.organisationLogoUrl : "/assets/images/def_item_image.jpg",
          organisationFacebook: rData.data.organisationFacebook,
          organisationTwitter: rData.data.organisationTwitter,
          organisationLinkedin: rData.data.organisationLinkedin
        });
        this.companyList = rData.data.organisationCompanys;
        if (this.companyList.length > 0) {
          this.company = rData.data.organisationCompanys[0].companyId;
        }
        this.route.params.subscribe(params => {
          this.tab = params['id'] == "0" ? "organization" : params['id'] == "1" ? "company" : "branch";
        });
        this.isLoading = false;
      } else {
        this.router.navigate(['/access-module/settings/organization-create']);
      }
    });
  }

  navigateToFacebookPage(): void {
    let facebookLink = this.orgEditParams.get('organisationFacebook')?.value;
    if (facebookLink) {
      if (!/^https?:\/\//i.test(facebookLink)) {
        facebookLink = 'https://' + facebookLink;
      }
      window.open(facebookLink, '_blank');
    }
  }

  navigateToLinkedinPage(): void {
    let linkedinLink = this.orgEditParams.get('organisationLinkedin')?.value;
    if (linkedinLink) {
      if (!/^https?:\/\//i.test(linkedinLink)) {
        linkedinLink = 'https://' + linkedinLink;
      }
      window.open(linkedinLink, '_blank');
    }
  }

  navigateToTwitterPage(): void {
    let twitterLink = this.orgEditParams.get('organisationTwitter')?.value;
    if (twitterLink) {
      if (!/^https?:\/\//i.test(twitterLink)) {
        twitterLink = 'https://' + twitterLink;
      }
      window.open(twitterLink, '_blank');
    }
  }

  initCharts() {
    this.organizationChart = {
      chart: {
        height: 325,
        type: 'area',
        fontFamily: 'Nunito, sans-serif',
        zoom: {
          enabled: false,
        },
        toolbar: {
          show: false,
        },
      },
      dataLabels: {
        enabled: false,
      },
      stroke: {
        show: true,
        curve: 'smooth',
        width: 2,
        lineCap: 'square',
      },
      dropShadow: {
        enabled: true,
        opacity: 0.2,
        blur: 10,
        left: -7,
        top: 22,
      },
      colors: ['#2196f3', '#e7515a'],
      markers: {
        discrete: [
          {
            seriesIndex: 0,
            dataPointIndex: 6,
            fillColor: '#1b55e2',
            strokeColor: 'transparent',
            size: 7,
          },
          {
            seriesIndex: 1,
            dataPointIndex: 5,
            fillColor: '#e7515a',
            strokeColor: 'transparent',
            size: 7,
          },
        ],
      },
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      xaxis: {
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        crosshairs: {
          show: true,
        },
        labels: {
          offsetX: 2,
          offsetY: 5,
          style: {
            fontSize: '12px',
            cssClass: 'apexcharts-xaxis-title',
          },
        },
      },
      yaxis: {
        tickAmount: 7,
        labels: {
          formatter: (value: number) => {
            return value / 1000 + 'K';
          },
          offsetX: -10,
          offsetY: 0,
          style: {
            fontSize: '12px',
            cssClass: 'apexcharts-yaxis-title',
          },
        },
      },
      grid: {
        borderColor: '#191e3a',
        strokeDashArray: 5,
        xaxis: {
          lines: {
            show: true,
          },
        },
        yaxis: {
          lines: {
            show: false,
          },
        },
        padding: {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        },
      },
      legend: {
        position: 'top',
        horizontalAlign: 'right',
        fontSize: '16px',
        markers: {
          width: 10,
          height: 10,
          offsetX: -2,
        },
        itemMargin: {
          horizontal: 10,
          vertical: 5,
        },
      },
      tooltip: {
        marker: {
          show: true,
        },
        x: {
          show: false,
        },
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          inverseColors: !1,
          opacityFrom: 0.19,
          opacityTo: 0.05,
          stops: [100, 100],
        },
      },
      series: [
        {
          name: 'Company A',
          data: [16800, 16800, 15500, 17800, 15500, 17000, 19000, 16000, 15000, 17000, 14000, 17000],
        },
        {
          name: 'Company B',
          data: [16500, 17500, 16200, 17300, 16000, 19500, 16000, 17000, 16000, 19000, 18000, 19000],
        },
      ],
    };
  }

  onFileChanged(event: any) {
    const file = event.target.files[0];
    if (file.files && file.files.length > 0) {
      this.formData.documentUpload = file.files[0];
    }
    const reader = new FileReader();
    const inData = new FormData();
    inData.append('orglogo', file);
    reader.readAsDataURL(file);
  }

  getOrganizationDetails() {
    this.editOrganizationModal.open();
  }

  updateOrganization() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.orgEditParams.valid) {
      const formData = new FormData();
      for (const key in this.orgEditParams.controls) {
        if (this.orgEditParams.controls.hasOwnProperty(key)) {
          const value = this.orgEditParams.get(key)?.value;
          if (key === "organisationEstablishedOn" && (value === null || value === undefined || value.trim() === "")) {
            continue;
          }
          if (key === "organisationLogo" && (value === null || value === undefined)) {
            continue;
          }
          formData.append(key, this.orgEditParams.get(key)?.value);
        }
      }
      this.authService.staff_org_updation(formData).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.editOrganizationModal.close();
          this.appService.createToast('Organization Details Updated', 'success');
        } else if (rData.statusCode === 1001) {
          this.isSubmit = false;
          this.appService.createToast('Email Id already taken', 'error');
        } else if (rData.statusCode === 1008) {
          this.isSubmit = false;
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.appService.createToast('Please fill in proper values', 'error');
      this.isSubmit = false;
    }
  }

  openWhatsappChat() {
    const url = `https://wa.me/${this.orgEditParams.get("organisationWbCountryCode")?.value + this.orgEditParams.get("organisationWhatsapp")?.value}`;
    window.open(url, '_blank');
  }
}


