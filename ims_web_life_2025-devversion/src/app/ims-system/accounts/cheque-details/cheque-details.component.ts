import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cheque-details',
  templateUrl: './cheque-details.component.html',
  styleUrls: ['./cheque-details.component.css']
})

export class ChequeDetailsComponent implements OnInit {

  @ViewChild('noteModal') noteModal !: ModalComponent;
  @ViewChild('chequenoteModal') chequenoteModal !: ModalComponent;
  companyList: any[] = [];
  branchList: any[] = [];
  selectedCompany: number = 0;
  selectedBranch: number = 0;
  selectedStatus: number = 1;
  loadFlag: boolean = true;
  loadFlag2:boolean = false;
  activeTab: string = "overdue"
  chequeList: any[] = [];
  chequeNumberList: any[] = [];
  bankList: any[] = [];
  public search = '';
  currentDataPage: number = 1;
  currentDataPerPage: number = 20;
  totalRows: number = 0;
  selectedCheque: any = null;
  userRoleLevel: number = 1;
  customerList: any = [];

  searchText: string = '';
searchResults: any[] = [];
totalSearchRows = 0;
searchPage = 1;
searchPerPage = 10;
searchMode = false;
overdueAmount=0;
rejectedAmount=0;
inhandAmount=0;
onholdAmount=0;
depositedAmount=0;
creditedAmount=0;
upcomingAmount=0;

  public cols = [
    { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
    { field: 'customer_name', title: 'Customer', isUnique: false },
    { field: 'bank', title: 'Bank', isUnique: false },
    { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
    { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
    { field: 'dueDays', title: 'Due Days', isUnique: false },
    { field: 'paymentDate', title: 'Payment Date', isUnique: false },
    { field: 'paymentNote', title: 'Note' },
    { field: 'action', title: 'Action', headerClass: "justify-center" },
  ];

  searchCols: any[] = []; 

  statusMap: { [key: number]: string } = {
  0: 'In Hand',
  1: 'Overdue',
  2: 'On Hold',
  3: 'Deposited',
  4: 'Rejected',
  5: 'Credited'
};

  filteredChequeParams = {
    customerName: "",
    customerBank: "",
    chequeId: null,
    page: 1,
    size: 10,
  };

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private appService: AppService
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      this.getChequeDetails();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId,
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      this.getChequeDetails();
      this.getCustomerList(this.selectedCompany);
      this.getChequeNumbers(this.selectedCompany);
      this.getAllBanks();
      //  this.onCompanyChange()
    } else {
      this.getChequeDetails();
    }
  }

  ngOnInit(): void {
    this.service.get_organization_details().subscribe((rData) => {
      if (rData.status != "success") {
        // this.companyList = rData.data.organisationCompanys;
        // this.selectedCompany = this.companyList[0].companyId;
        // this.onCompanyChange(this.companyList[0]);
      }
    });
  }

  onCompanyChange(data: any) {
    this.branchList = [
      { branchId: 0, branchName: 'All Branches' },
      ...data.companyBranches
    ];
    this.selectedBranch = 0;
    this.getCustomerList(this.selectedCompany);
  }

  updateSubStatus(status: number, data: any) {
    console.log("---status----",status);
    console.log("---data----",data);
    data.paymentChequeStatus = status;
    if(status==5){
      data.paymentChequecreditedDate = null;
      this.selectedCheque = data;
      this.chequenoteModal.open();
    }else{
    this.service.updateChequeStatus(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.chequeList = this.chequeList.filter((col: any) => col.paymentId !== data.paymentId);
        this.appService.createToast('Status Updated', 'success');
        this.chequeList = [...this.chequeList];
        // this.cdr.detectChanges();
      } else {
        this.appService.createToast('Some error occurred, please try again', 'danger');
      }
    });
    }
    

  }

  saveChequeNote(data: any) {
    console.log("---------data-",data);
    this.service.updateChequeStatus(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.appService.createToast('Notes Updated', 'success');
        this.selectedCheque = null;
        this.noteModal.close();
        this.chequenoteModal.close();
      } else {
        this.selectedCheque = null;
        this.appService.createToast('Some error occurred, please try again', 'danger');
        this.chequenoteModal.close();
        this.noteModal.close();
      }
    });
  }

  getChequeDetails() {
    this.loadFlag = true;
    let data = {
      "companyId": this.selectedCompany,
      "branchId": this.selectedBranch,
      "selectedStatus": this.selectedStatus,
      "page": this.currentDataPage - 1,
      "size": this.currentDataPerPage
    };
    this.service.getChequeDetails(data).subscribe((rData) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.chequeList = rData.data.content;
        this.overdueAmount==0?this.overdueAmount=rData.data.content[0]?.dueTotalAmount:"";
        this.rejectedAmount==0?this.rejectedAmount=rData.data.content[0]?.rejectedTotalAmount:"";
        this.inhandAmount==0?this.inhandAmount=rData.data.content[0]?.inhandTotalAmount:"";
        this.onholdAmount==0?this.onholdAmount=rData.data.content[0]?.onholdTotalAmount:"";
        this.depositedAmount==0?this.depositedAmount=rData.data.content[0]?.depositedTotalAmount:"";
        this.creditedAmount==0?this.creditedAmount=rData.data.content[0]?.creditedTotalAmount:"";
        this.upcomingAmount==0?this.upcomingAmount=rData.data.content[0]?.upcomingTotalAmount:"";
        this.chequeList.forEach((item: any) => {
          item.customer_name = item.paymentCustomer.customerCompanyName != null ? item.paymentCustomer.customerCompanyName.toUpperCase() : item.paymentCustomer.customerContactName.toUpperCase();
          item.bank = item.paymentBank != null ? item.paymentBank.bankName.toUpperCase() : 'Nil';
          const inputDateStr = item.paymentExpiryDate;
          const inputDate = new Date(inputDateStr);
          const today = new Date();
          inputDate.setHours(0, 0, 0, 0);
          today.setHours(0, 0, 0, 0);
          const diffTime = today.getTime() - inputDate.getTime();
          item.dueDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        });
        this.loadFlag = false;
      }
    });
  }

  getUpcomingCheques() {
  this.loadFlag = true;

  const data = {
    companyId: this.selectedCompany,
    branchId: this.selectedBranch,
    page: 0, 
    size: 10 
  };

  this.service.getChequeDetailsUpcoming(data).subscribe((rData: any) => {
    if (rData.status === "Success") {
      let allCheques = rData.data.content;

      const today = new Date();
      today.setHours(0,0,0,0);
      const fiveDaysLater = new Date();
      fiveDaysLater.setDate(today.getDate() + 10);
      fiveDaysLater.setHours(23,59,59,999);

      // Filter for cheques due in next 5 days
      this.chequeList = allCheques.filter((item: any) => {
        const dueDate = new Date(item.paymentExpiryDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate >= today && dueDate <= fiveDaysLater;
      });

      // Map extra fields if needed
      this.chequeList.forEach((item: any) => {
        item.customer_name =
          item.paymentCustomer.customerCompanyName != null
            ? item.paymentCustomer.customerCompanyName.toUpperCase()
            : item.paymentCustomer.customerContactName.toUpperCase();

        item.bank =
          item.paymentBank != null
            ? item.paymentBank.bankName.toUpperCase()
            : "Nil";

        const inputDate = new Date(item.paymentExpiryDate);
        inputDate.setHours(0, 0, 0, 0);
        const todayCopy = new Date();
        todayCopy.setHours(0, 0, 0, 0);

        const diffMs = inputDate.getTime() - todayCopy.getTime();  
        item.dueDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      });

      this.totalRows = this.chequeList.length;
      this.loadFlag = false;
    }
  });
}


  changeServer(data: any) {
    this.currentDataPage = data.current_page;
    this.currentDataPerPage = data.pagesize;
    this.getChequeDetails();
  }

  onTabValueChange() {
    //0-In Hand, 1- Overdue, 2-On Hold, 3- Deposited, 4- Rejected, 5- Credited
    this.currentDataPage = 1;
    this.currentDataPerPage = 20;
    if (this.activeTab == "inhand") {
      this.selectedStatus = 0;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due In', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
        { field: 'action', title: 'Action', headerClass: "justify-center" },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "overdue") {
      this.selectedStatus = 1;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due Days', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
        { field: 'action', title: 'Action', headerClass: "justify-center" },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "onhold") {
      this.selectedStatus = 2;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due Days', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
        { field: 'action', title: 'Action', headerClass: "justify-center" },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "deposited") {
      this.selectedStatus = 3;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due Days', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
        { field: 'action', title: 'Action', headerClass: "justify-center" },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "rejected") {
      this.selectedStatus = 4;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due Days', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "credited") {
      this.selectedStatus = 5;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Credited On', isUnique: false, headerClass: "justify-center" },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
      ];
       this.getChequeDetails();
    } else if (this.activeTab == "upcoming") {
      this.selectedStatus = 6;
      this.cols = [
        { field: 'paymentChequeNumber', title: 'Cheque No', isUnique: true },
        { field: 'customer_name', title: 'Customer', isUnique: false },
        { field: 'bank', title: 'Bank', isUnique: false },
        { field: 'paymentAmount', title: 'Amount', isUnique: false, headerClass: "right-data" },
        { field: 'paymentExpiryDate', title: 'Due Date', isUnique: false, headerClass: "justify-center" },
        { field: 'dueDays', title: 'Due In', isUnique: false },
        { field: 'paymentDate', title: 'Payment Date', isUnique: false },
        { field: 'paymentNote', title: 'Note' },
      ];
      this.getUpcomingCheques();
    }
  }

  openNoteModal(data: any) {
    this.selectedCheque = data;
    this.noteModal.open();
  }

onSearch() {
  this.searchPage = 1; // reset page
  this.loadSearchResults();
}

loadSearchResults() {
  this.loadFlag2 = true;
  const payload = {
    customerName: this.filteredChequeParams.customerName || null,
    customerBank: this.filteredChequeParams.customerBank || null,
    chequeId: this.filteredChequeParams.chequeId || null,
    companyId: this.selectedCompany,
    branchId: this.selectedBranch,
    page: this.searchPage - 1,
    size: this.searchPerPage,
  };

  this.service.getSearchChequeDetails(payload).subscribe((res: any) => {
    this.searchResults = res.data?.content || [];
  this.totalSearchRows = res.data?.totalElements || 0;
    this.searchResults.forEach((item: any) => {

      const inputDateStr = item.paymentExpiryDate;
      const inputDate = new Date(inputDateStr);
      const today = new Date();
      inputDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);

      const diffTime = today.getTime() - inputDate.getTime();
      item.dueDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    });

   this.setColsForStatus(this.selectedStatus);

    this.searchMode = true;
    this.loadFlag2 = false; 
  });
}

setColsForStatus(status: number) {
  this.searchCols  = [
    { field: "paymentChequeNumber", title: "Cheque No", isUnique: true },
    { field: "paymentCustomer.customerCompanyName", title: "Customer", isUnique: false },
    { field: "paymentBank.bankName", title: "Bank", isUnique: false },
    { field: "paymentAmount", title: "Amount", isUnique: false, headerClass: "right-data" },
    { field: "paymentExpiryDate", title: status === 5 ? "Credited On" : "Due Date", isUnique: false, headerClass: "justify-center" },
    { field: "dueDays", title: status === 0 ? "Due In" : "Due Days", isUnique: false }, // FE-calculated
    { field: "paymentDate", title: "Payment Date", isUnique: false },
    { field: "paymentChequeStatus", title: "Status", isUnique: false }, // map with helper
    { field: "paymentNote", title: "Note", isUnique: false },
  ];

  // Add action column only if required for status
  if ([0, 1, 2, 3].includes(status)) {
    this.cols.push({ field: "action", title: "Action", headerClass: "justify-center" });
  }
}

toUpperCase(text: string): string {
    return text.toUpperCase();
  }

changeSearchServer(event: any) {
  this.searchPage = event.current_page || event.page || 1; 
  this.searchPerPage = event.pageSize || 10;
  this.loadSearchResults();
}


getCustomerList(companyId: any) {
    this.customerList = [];
    this.service.getCustomerListByCompanyId({ companyId }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.customerList = rData.data
          .filter((customer: any) => customer.customerStatusFlag === false)
          .map((customer: any) => ({
            ...customer,
            customerId: customer.customerId,
            customerName: customer.customerType === 1
              ? this.capitalize(customer.customerCompanyName)
              : this.capitalize(customer.customerContactName),
          }));
          
      }
    });
    
  }

  getChequeNumbers(companyId: any) {
  this.service.getChequeNumbersByCompany({ companyId }).subscribe((res: any) => {
    if (res.status === "Success") {
      this.chequeNumberList = res.data; // this will be just string array
    }
    
    
  });
}

getAllBanks() {
  this.service.getAllBanks().subscribe((res: any) => {
    if (res.status === "Success") {
      this.bankList = res.data;
      
    }
  });
}

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

}
