import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-company-view',
  templateUrl: './company-view.component.html',
  styleUrls: ['./company-view.component.css']
})
export class CompanyViewComponent implements OnInit {

  @Input() organizationId: any;
  companyChart: any;
  isLoading: boolean = true;
  companyList: any[] = [];
  selectedCompany: any;
  company: string = "";
  branch: string = "";

  constructor(
    private router: Router,
    public fb: FormBuilder,
    private authService: PostAuthService,
    public appService: AppService,
  ) {
  }

  ngOnInit(): void {
    this.initCharts();
    this.authService.staff_company_list({ "organizationId": this.organizationId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.companyList = rData.data;
        if(this.companyList.length>0){
          this.selectedCompany = rData.data[0];
          this.company = rData.data[0].companyId;
          this.selectedCompany.companyLogoUrl = this.selectedCompany.companyLogoUrl != null && this.selectedCompany.companyLogoUrl != "" ?this.selectedCompany.companyLogoUrl : "/assets/images/def_item_image.jpg";
          this.selectedCompany.companyBranches.length > 0 ? this.branch = this.selectedCompany.companyBranches[0].branchId : this.branch = "";
        }
        setTimeout(() => {
          this.isLoading = false;
        }, 600);
      } else {
        this.isLoading = false;
        this.appService.createToast('Company Details Not Found', 'error');
      }
    });
  }

  openWhatsappChat() {
    const url = `https://wa.me/${this.selectedCompany.companyWbCountryCode + this.selectedCompany.companyWpNumber}`;
    window.open(url, '_blank');
  }

  onCompanyChange(event: any): void {
    let temp= this.companyList.find((item: any) => item.companyId == event );
    console.log(temp);
    temp.companyLogoUrl = temp.companyLogoUrl !== null ?temp.companyLogoUrl : "/assets/images/def_item_image.jpg";
    temp.companyBranches.length > 0 ? this.branch = temp.companyBranches[0].branchId : this.branch = "";
    this.selectedCompany=temp;
  }

  navigateToFacebookPage(): void {
    let facebookLink = this.selectedCompany.companyFbUrl;
    if (facebookLink) {
      if (!/^https?:\/\//i.test(facebookLink)) {
        facebookLink = 'https://' + facebookLink;
      }
      window.open(facebookLink, '_blank');
    }
  }

  navigateToLinkedinPage(): void {
    let linkedinLink = this.selectedCompany.companyLinkedinUrl;
    if (linkedinLink) {
      if (!/^https?:\/\//i.test(linkedinLink)) {
        linkedinLink = 'https://' + linkedinLink;
      }
      window.open(linkedinLink, '_blank');
    }
  }

  navigateToTwitterPage(): void {
    let twitterLink = this.selectedCompany.companyTwitter;
    if (twitterLink) {
      if (!/^https?:\/\//i.test(twitterLink)) {
        twitterLink = 'https://' + twitterLink;
      }
      window.open(twitterLink, '_blank');
    }
  }

  initCharts() {
    this.companyChart = {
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
          name: 'Branch A',
          data: [16800, 16800, 15500, 17800, 15500, 17000, 19000, 16000, 15000, 17000, 14000, 17000],
        },
        {
          name: 'Branch B',
          data: [16500, 17500, 16200, 17300, 16000, 19500, 16000, 17000, 16000, 19000, 18000, 19000],
        },
      ],
    };
  }

  onFileChanged(event: any) {
    // const file = event.target.files[0];
    // if (file.files && file.files.length > 0) {
    //   this.formData.documentUpload = file.files[0];
    // }
    // const reader = new FileReader();
    // const inData = new FormData();
    // inData.append('companylogo', file);
    // reader.readAsDataURL(file);
  }

  navigateToCompanyEdit() {
    const encryptedCompanyId = CryptoJS.AES.encrypt(String( this.company), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/organization/company-settings/company-edit'], { queryParams: { companyId: encryptedCompanyId } });
  }

  navigateToCompanyCreate() {
    const encryptedCompanyId = CryptoJS.AES.encrypt(String( this.organizationId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/organization/company-settings/company-create'], { queryParams: { organizationId: encryptedCompanyId } });
  }
}
