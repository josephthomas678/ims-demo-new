import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
  selector: 'app-counting-list-module',
  templateUrl: './counting-list-module.component.html',
  styleUrls: ['./counting-list-module.component.css']
})
export class CountingListModuleComponent implements OnInit {

  tab: string = 'pending';
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  assignedList:any = [];;

  userId : any;
  constructor(
    public fb: FormBuilder,
    private router: Router,
    private service: PostAuthService,
  ) {

    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {

      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));

      this.getstockcheckAssignedList(this.userId);
  
    } else {
      this.getstockcheckAssignedList(this.userId);
      // this.getAllSalesList();
    }
  }

  ngOnInit() {
  }

  getstockcheckAssignedList(userId:any){

    this.service.getstockcheckAssignedListnyuserId({ userId }).subscribe((rData: any) => {
        if (rData.status == "Success"){
          this.assignedList = rData.data;
        }


  

  // Helper function to calculate percentage



});


  //       this.service.getstockcheckAssignedListnyuserId({"userId":userId}).subscribe((rData: any) => {
  //     if (rData.status == "Success") {
  //       if(rData.data[0].stockcheckStatus == 0 || rData.data[0].stockcheckStatus == 1 || rData.data[0].stockcheckStatus == 2 || rData.data[0].stockcheckStatus == 3){
  //       this.countoneDetails = rData.data.filter((item: { itemcheckStatus: number; }) => item.itemcheckStatus == 0 || item.itemcheckStatus == 1);
  //       const TotalcountedLineItems = this.countoneDetails.filter((item: { itemcheckCountoneQuantity: null; }) => item.itemcheckCountoneQuantity !== null).length;
  //       this.countoneDetails.totalLineItems = this.countoneDetails.length;
  //       this.countoneDetails.totalcountingPercentage = (((parseFloat(TotalcountedLineItems)/parseFloat(this.countoneDetails.totalLineItems))*100).toFixed(2))+"%";
  //       }
  //   if(rData.data[0].stockcheckStatus == 4 || rData.data[0].stockcheckStatus == 5 || rData.data[0].stockcheckStatus == 6){
  //       this.countwoDetails = rData.data.filter((item: { itemcheckStatus: number; }) => item.itemcheckStatus == 2);

  //       const Totalcounted2LineItems = this.countwoDetails.filter((item: { itemcheckCountwoQuantity: null; }) => item.itemcheckCountwoQuantity !== null).length;

  //       this.countwoDetails.totalLineItems = this.countwoDetails.length;
  //       this.countwoDetails.totalcountingPercentage = (((parseFloat(Totalcounted2LineItems)/parseFloat(this.countwoDetails.totalLineItems))*100).toFixed(2))+"%";
  //   }

  //       this.counthreeDetails = rData.data.filter((item: { itemcheckStatus: number; }) => item.itemcheckStatus == 3);
  //       const Totalcounted3LineItems = this.counthreeDetails.filter((item: { stockcheckCounthreeQuantity: null; }) => item.stockcheckCounthreeQuantity !== null).length;
  //       this.counthreeDetails.totalLineItems = this.counthreeDetails.length;
  //       this.counthreeDetails.totalcountingPercentage = (((parseFloat(Totalcounted3LineItems)/parseFloat(this.counthreeDetails.totalLineItems))*100).toFixed(2))+"%";
  //     } else {
        
  //     }

    
  // });
}

  onCardClick(data:any) {
    
    const encodedParam = CryptoJS.AES.encrypt(String(this.userId), environment.secret_key).toString();
    this.router.navigate(['/access-module/inventory/counting-screen-module'], {
      queryParams: { userId: encodedParam },
    });
  }
}