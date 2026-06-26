import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-email-template',
  templateUrl: './email-template.component.html',
  styleUrls: ['./email-template.component.css']
})
export class EmailTemplateComponent implements OnInit {

  @ViewChild('quillEditorObj', { static: false }) quillEditorObj!: any;
  isSubmitForm = false;
  emailForm!: FormGroup;
  templateId!: any;
  companyList: any;
  showPassword: boolean = false;
  is_btn_active: boolean = false;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';

  editorOptions = {
    toolbar: [[{ header: [1, 2, false] }], ['bold', 'italic', 'underline', 'link'], [{ list: 'ordered' }, { list: 'bullet' }], ['clean']],
  };

  constructor(public fb: FormBuilder,
    private service: PostAuthService,
    private route: ActivatedRoute,
    private appService: AppService,
    private router: Router,
  ) {
    this.emailForm = this.fb.group({
      emailTempId: [''],
      emailTempCompanyId: ['', [Validators.required]],
      emailTempCompany: [Object],
      emailTempTitle: ['', [Validators.required]],
      emailTempSourceType: ['', [Validators.required]],
      emailTempType: [1],
      emailTempFromName: ['', [Validators.required]],
      emailTempFromEmail: ['', [Validators.required]],
      emailTempPassword: ['', [Validators.required]],
      emailTempCC: [''],
      emailTempBCC: [''],
      emailTempSubject: ['', [Validators.required]],
      emailTempBody: ['', [Validators.required]],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      let branches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      this.onCompanyChange(this.selectedCompanyId);
      this.emailForm.patchValue({
        emailTempCompanyId: this.selectedCompanyId,
        emailTempCompany: branches[0]?.userBranchMasterId?.branchCompany
      });
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.emailForm.patchValue({ emailTempCompanyId: this.selectedCompanyId.toString() });
      this.onCompanyChange(this.selectedCompanyId);
    }
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['param']), environment.secret_key);
      this.templateId = Number(bytes.toString(CryptoJS.enc.Utf8));
    });
    this.getAllCompanyList();
    if (this.templateId != 0) {
      this.getEmailDetailsById();
      this.getAllCompanyList();
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
      }
    });
  }

  onCompanyChange($event: any) {
    const selectedCompany = this.companyList.find((comp: { companyId: any; }) => comp.companyId === $event);
    this.emailForm.patchValue({ emailTempCompanyId: selectedCompany });
    this.emailForm.patchValue({
      emailTempCompany: selectedCompany,
    });
  }

  getEmailDetailsById() {
    this.service.getEmailDetailsById({ "emailTempId": this.templateId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        // this.onCompanyChange(rData.data.emailTempCompany.emailTempCompanyId);
        this.emailForm.patchValue({
          emailTempId: rData.data.emailTempId,
          emailTempTitle: rData.data.emailTempTitle,
          emailTempCompanyId: rData.data.emailTempCompany.companyId,
          emailTempCompany: rData.data.emailTempCompany,
          emailTempSourceType: rData.data.emailTempSourceType.toString(),
          emailTempType: rData.data.emailTempType,
          emailTempFromName: rData.data.emailTempFromName,
          emailTempFromEmail: rData.data.emailTempFromEmail,
          emailTempPassword: rData.data.emailTempPassword,
          emailTempCC: rData.data.emailTempCC,
          emailTempBCC: rData.data.emailTempBCC,
          emailTempSubject: rData.data.emailTempSubject,
          emailTempBody: rData.data.emailTempBody,
        })
      }
    });
  }

  onDiscard() {
    this.router.navigate(['/access-module/settings/general-settings'])
  }

  onSubmit() {
    console.log(this.emailForm.value);
    if (this.templateId === 0) {
      this.saveEmailTemplate();
    } else {
      this.updateEmailTemplate();
    }
  }

  saveEmailTemplate() {
    this.isSubmitForm = true;
    if (this.emailForm.valid) {
      this.is_btn_active = true;
      this.service.saveEmailTemplate(this.emailForm.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Email Template Save Successfully', 'success');
          this.router.navigate(['/access-module/settings/general-settings']);
          this.is_btn_active = false;
        } else {
          this.is_btn_active = false;
        }
      });
    } else {
      this.is_btn_active = false;
      this.appService.createToast('Enter Required Fields', 'error');
      this.logFormValidationErrors(this.emailForm);
    }
  }

  updateEmailTemplate() {
    this.isSubmitForm = true;
    if (this.emailForm.valid) {
      this.service.updateEmailTemplate(this.emailForm.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Email Template Updated Successfully', 'success');
          this.router.navigate(['/access-module/settings/general-settings'])
        } else {

        }
      });
    } else {
      this.appService.createToast('Enter Required Fields', 'error');
      this.logFormValidationErrors(this.emailForm);
    }
  }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Field: ${key}, Errors:`, errors);
      }
    });
  }
}
