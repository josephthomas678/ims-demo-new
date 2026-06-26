import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-branchview',
  templateUrl: './branchview.component.html',
  styleUrls: ['./branchview.component.css']
})
export class BranchviewComponent implements OnInit {
  @Input() organizationId: any;
  @Input() companyList: any;
  companyId!: number;
  isLoading:boolean=true;
  branchDetails:any;

  branchId!: number;
  branchList: any[] = [];
  constructor(
    private router: Router,
    private authService: PostAuthService,
    public appService: AppService,
  ) {
    
  }

  ngOnInit(): void {
    if(this.companyList.length>0){
      this.companyId=this.companyList[0].companyId;
      this.getBranchList();
    }else{
      setTimeout(() => {
        this.isLoading = false;
      },600);
    }
  }
  onCompanyChange(event:any){
    this.companyId=event;
    this.getBranchList();
  }

  getBranchList() {
    this.authService.getBranchListByCompanyForOrg({ "companyId": this.companyId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
        if(this.branchList.length>0){
          this.branchId = rData.data[0].branchId;
          this.branchDetails=rData.data[0];
        }
        setTimeout(() => {
          this.isLoading = false;
        }, 600);
      }else {
        this.isLoading = false;
        this.appService.createToast('Company Details Not Found', 'error');
      }
    });
  }
  openWhatsappChat() {
    const url = `https://wa.me/${this.branchDetails.branchWbCountryCode + this.branchDetails.branchWhatsapp}`;
    window.open(url, '_blank');
  }

  onBranchChange(event: any): void {
    this.branchDetails=this.branchList.find((item)=>item.branchId==event);
    // this.authService.get_branch_details_by_id(event).subscribe((rData) => {
    //   if (rData.status == "Success") {
    //     this.branchDetails = rData.data;
    //   }
    // });
  }
  navigateToBranchEdit() {
    // this.router.navigate(['/access-module/settings/organization/branch-settings/branch-edit/'+this.branchId]);
    const encryptedCompanyId = CryptoJS.AES.encrypt(String( this.branchId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/organization/branch-settings/branch-edit'], { queryParams: { branchId: encryptedCompanyId } });
  }

  navigateToBranchCreate() {
    const encryptedCompanyId = CryptoJS.AES.encrypt(String( this.companyId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/organization/branch-settings/branch-create'], { queryParams: { companyId: encryptedCompanyId } });
  }

  navigateToCompanyCreate() {
    const encryptedCompanyId = CryptoJS.AES.encrypt(String( this.organizationId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/organization/company-settings/company-create'], { queryParams: { organizationId: encryptedCompanyId } });
  }

}
