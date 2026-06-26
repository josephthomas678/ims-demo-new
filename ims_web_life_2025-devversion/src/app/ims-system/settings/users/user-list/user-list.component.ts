import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})

export class UserListComponent implements OnInit {

  @ViewChild('modal7') statusModal!: ModalComponent;
  @ViewChild('changePass') changePass!: ModalComponent;
  userPasswordForm!: FormGroup;
  searchUser: string = '';
  userRoleList: any[] = [];
  userList: any[] = [];
  isLoading = true;
  selectedUser: any = null;
  selectedStatus: number = 0;
  passwordChangeUser: any
  ispassSubmit: boolean = false;
  isSubmit: boolean = false;
  currentEmployee: any;
  payOutAmount: number = 0;
  monthName: string = '';
  isPayFlag: boolean = false;

  @ViewChild('walletModal') walletModal!: ModalComponent;
  cols: any[] = [
    { field: 'userId', title: 'User ID', unique: true },
    { field: 'userName', title: 'User Name' },
    { field: 'userRole.roleName', title: 'User Role' },
    { field: 'userPhone', title: 'Contact Number' },
    { field: 'userEmail', title: 'Email' },
    { field: 'userRole.roleLevelFlag', title: 'Access Level' },
    { field: 'status', title: 'Status', sort: false, headerClass: 'justify-center' },
    { field: 'wallet', title: 'Wallet', sort: false, headerClass: 'justify-center' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
  userFilters: any = {
    userId: '',
    userLevel: '',
    companyId: '',
    branchId: '',
  }
  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService,
    private router: Router
  ) {
    this.userPasswordForm = this.fb.group({
      password: ['', Validators.required],
      us_confirm_password: ['', Validators.required],
      duplication: [true]
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userFilters.userLevel = userRole.roleLevelFlag;
    this.userFilters.companyId =  atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
    this.userFilters.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
  };

  ngOnInit(): void {
    this.getAllUserList();
  }

  getUserDetailsById(user: any) {
    const encryptedId = CryptoJS.AES.encrypt(String(user.userId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/users-list/users-edit'], { queryParams: { userId: encryptedId } });
  }

  getAllUserList() {
    this.service.get_all_user_list(this.userFilters).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
        this.isLoading = false;
      } else {
        this.isLoading = false;
        this.appService.createToast('User cant be fetched, please contact administrator', 'danger');
      }
    });
  }

  addUser() {
    this.router.navigate(['/access-module/settings/users-list/users-create']);
    // this.addUserModal.open();
  }

  changeUserStatus(value: any) {
    this.selectedUser = value;
    this.statusModal.open();
  }

  closeStatusModal() {
    this.selectedUser = null;
    this.statusModal.close();
  }

  updateStatus() {
    this.updateUserDetails(this.selectedUser);
    this.statusModal.close();
  }

  updateUserDetails(user: any) {
    if (this.selectedStatus > 0) {
      this.selectedUser.userStatusflag = this.selectedStatus;
      this.service.update_user_basic_details(this.selectedUser).subscribe((rData: any) => {
        this.selectedUser = null;
        this.selectedStatus = 0;
        if (rData.status === 'Success') {
          this.appService.createToast('User status updated successfully', 'success');
          this.getAllUserList();
        } else {
          this.appService.createToast('User status cant update, please contact administrator', 'danger');
        }
      });
    }
  }

  togglePasswordChangeModal(usDet: any) {
    this.passwordChangeUser = [];
    this.passwordChangeUser = usDet
    this.changePass.open()
  }

  updateUserPassword() {
    this.isSubmit = this.ispassSubmit = true;
    if ((this.userPasswordForm.value.us_confirm_password) != (this.userPasswordForm.value.password)) {
      this.userPasswordForm.patchValue({
        duplication: false
      })
      this.isSubmit = false;
      return;
    }
    this.service.updateUserPassword({
      'userID': this.passwordChangeUser.userId,
      'password': this.userPasswordForm.value.us_confirm_password
    }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.appService.createToast('Password Updated', 'success');
        this.changePass.close();
        this.userPasswordForm = this.fb.group({
          password: ['', Validators.required],
          us_confirm_password: ['', Validators.required],
          duplication: [true]
        });
        this.ispassSubmit = this.isSubmit = false;
      } else {
        this.appService.createToast('Error Updating Password!, please contact administrator', 'danger');
      }
    });
  }

  showEmployeeWallet(value: any) {
    this.currentEmployee = null;

    this.service.getSalesManWalletDetails({ "userId": value.userId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.currentEmployee = rData.data;
        this.currentEmployee.userId = value.userId;
        this.currentEmployee.totalPaid = 0;
        this.currentEmployee.empName = value.userName;
        const monthAbbr = ['January', 'February', 'March', 'April', 'May', 'June',
          'July', 'August', 'September', 'October', 'November', 'December'];
        const currentMonth = new Date().getMonth()
        this.monthName = monthAbbr[currentMonth - 1];
        rData.data.walletTransaction.forEach((element: any) => {
          if (element.incWalletTransactionType) {
            this.currentEmployee.totalPaid = this.currentEmployee.totalPaid + element.incWalletAmount;
          } else {
            this.currentEmployee.qualified = this.currentEmployee.qualified + element.incWalletAmount;
          }
        });

        this.currentEmployee.totalEligible = Math.round((this.currentEmployee.walletTotalAmount - this.currentEmployee.totalPaid) * 100) / 100;
        this.currentEmployee.totalOnHold = Math.round((this.currentEmployee.walletTotalAmount - this.currentEmployee.walletAchivedAmount) * 100) / 100;
        this.currentEmployee.totalQualified = Math.round((this.currentEmployee.walletAchivedAmount - this.currentEmployee.totalPaid) * 100) / 100;
        this.isLoading = false;
      } else {
        this.isLoading = false;
      }
    });
    this.payOutAmount = 0;
    this.walletModal.open();
  }

  payOutToUser(data: any) {
    this.isPayFlag = true;
    if (!isNaN(Number(this.payOutAmount))) {
      if (Number(this.payOutAmount) > parseFloat(data.totalQualified)) {
        this.isPayFlag = false;
        this.appService.createToast('Pay out amount exceeds qualified amount', 'danger');
      } else {
        this.service.employeeIncentivePayout({ "userId": data.userId, "payOutAmount": this.payOutAmount }).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.appService.createToast('Incentive paid successfully', 'success');
            this.walletModal.close();
            this.isPayFlag = false;
          } else {
            this.appService.createToast('Some error occurred, Please try again', 'danger');
            this.isPayFlag = false;
          }

        });
      }
    } else {
      this.isPayFlag = false;
      this.appService.createToast('Please provide a valid amount', 'danger');
    }
  }
}