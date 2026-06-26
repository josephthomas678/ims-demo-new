import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-email-customer',
  templateUrl: './email-customer.component.html',
  styleUrls: ['./email-customer.component.css']
})

export class EmailCustomerComponent implements OnInit {

  @ViewChild('quillEditorObj', { static: false }) quillEditorObj!: any;
  isSubmitForm = false;
  emailForm!: FormGroup;
  customerId!: number;
  companyId: any;
  salessummaryStartDate: any;
  salessummaryEndDate: any;
  paidStatus: any;
  companyName: any;
  companyEmail: any;
  companyContact: any;
  companyAddress: any;
  companyCity: any;
  companyZone: any;
  salestype: any;
  salesMan: any;
  roleName: any;
  userContact: any;
  userName: any;
  templateList: any[] = [];
  isSendMail: boolean = false;
  customerEmail: any;
  customerToEmail: any;
  customerCCEmail: any;
  templateEmailCC: any = '';
  userId: any;
  salesTotalpaid: any;
  isPaidDetailsChecked: boolean = false;
  isLPOChecked: boolean = false;
  companyList: any;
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
      emailTemplate: [[], [Validators.required]],
      emailCustomerContacts: ['', [Validators.required, Validators.email]],
      emailFromName: ['', [Validators.required]],
      emailFrommail: ['', [Validators.required, Validators.email]],
      emailPassword: [''],
      emailCC: [''],
      emailBCC: ['', Validators.email],
      emailSubject: ['', [Validators.required]],
      emailBody: ['', [Validators.required]],
      pdfData: [Object],
      startDate: [''],
      endDate: [''],
      customerId: [''],
      paidStatus: [''],
      salesTotal: [''],
      salestype: [''],
      companyId: [''],
      isLPOChecked: [''],
      isPaidDetailsChecked: [''],
    });
  }

  ngOnInit(): void {
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    setTimeout(() => {
    }, 1000);
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['customerId']), environment.secret_key);
      this.customerId = Number(bytes.toString(CryptoJS.enc.Utf8));
      this.companyId = params['companyId'];
      this.salessummaryStartDate = params['salessummaryStartDate'];
      this.salessummaryEndDate = params['salessummaryEndDate'];
      this.paidStatus = Number(params['paidStatus']);
      this.salesTotalpaid = params['salesTotalpaid'];
      this.salestype = params['salesorderType'];
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(localStorage.getItem('usercompanyId') || '{}'));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.emailForm.patchValue({
        companyId: this.selectedCompanyId
      });
      this.getAllEmailTemplateList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.emailForm.patchValue({
        companyId: this.selectedCompanyId
      });
    }
    this.getAllEmailTemplateList();
    this.getUserDetails();
    this.getCompanyDetails();
    this.getCustomerById();
  }

  getAllEmailTemplateList() {
    this.service.getAllEmailTemplate({ "emailTempSourceType": 3, "companyId": this.emailForm.value.companyId }).subscribe((rData: any) => {
      if (rData.data && rData.data.length > 0) {
        this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 3);
        this.emailForm.controls['emailTemplate'].setValue(this.templateList[0].emailTempTitle);
        this.onTemplateChange(this.templateList[0]);
      }
    });
  }

  getUserDetails() {
    this.service.get_user_details_by_id({ userId: this.userId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.salesMan = rData.data.userName;
        this.roleName = rData.data.userRole.roleName;
        this.userContact = rData.data.userPhoneCode + rData.data.userPhone;
      }
    });
  }

  getCompanyDetails() {
    this.service.get_company_details_by_id({ "companyId": this.companyId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.companyName = rData.data.companyName;
        this.companyEmail = rData.data.companyContactEmail;
        this.companyContact = rData.data.companyCountryCode + rData.data.companyContactNumber;
        this.companyAddress = rData.data.companyAddress;
        this.companyCity = rData.data.companyCity.cityName;
        this.companyZone = rData.data.companyCity.cityState.stateName;
      } else {
        this.appService.createToast('Company details not found', 'error');
      }
    });
  }

  onTemplateChange(selectedTemplateId: any) {
    if (!selectedTemplateId) return;
    this.service.getEmailDetailsById({ emailTempId: selectedTemplateId.emailTempId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.templateEmailCC = rData.data.emailTempCC || '';
        this.emailForm.patchValue({
          emailFromName: rData.data.emailTempFromName,
          emailFrommail: rData.data.emailTempFromEmail,
          emailPassword: rData.data.emailTempPassword,
          emailSubject: rData.data.emailTempSubject,
          emailBody: rData.data.emailTempBody,
          pdfData: [Object],
        });
      }
    });
  }

  getCustomerById() {
    this.service.getCustomerDetailsById({ customerId: this.customerId }).subscribe((rData: any) => {
      if (rData.status === "Success") {
        this.customerEmail = rData.data.customerContactEmail;
        this.customerToEmail = rData.data.customerToEmail ? rData.data.customerToEmail : rData.data.customerContactEmail
        this.customerCCEmail = rData.data.customerCCEmails ? rData.data.customerCCEmails : "";
        // Clean up and split into arrays (assuming comma-separated emails)
        const templateCCList = this.templateEmailCC ? this.templateEmailCC.split(',').map((email: string) => email.trim()).filter(Boolean) : [];
        const customerCCList = this.customerCCEmail ? this.customerCCEmail.split(',').map((email: string) => email.trim()).filter(Boolean) : [];

        // Merge and deduplicate
        const mergedCCList = Array.from(new Set([...templateCCList, ...customerCCList]));
        // Join back to string or set as empty
        const resolvedCC = mergedCCList.length > 0 ? mergedCCList.join(', ') : '';
        console.log("mergedCCList=====>" + mergedCCList)
        this.emailForm.patchValue({
          emailCustomerContacts: this.customerToEmail,
          emailCC: resolvedCC
        });
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  toggleCheckbox(controlName: string, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.emailForm.patchValue({
      [controlName]: isChecked,
    });
  }

  sendEmail() {
    this.isSubmitForm = true;
    if (this.emailForm.valid) {
      this.isSendMail = true;
      if (this.emailForm.invalid) {
        return;
      }
      let emailBody = this.emailForm.get('emailBody')?.value || '';
      let emailFromName = this.emailForm.get('emailFromName')?.value || '';
      let emailSubject = this.emailForm.get('emailSubject')?.value || '';
      let updatedEmailBody = emailBody
        .replace(/{{{End_Period}}}/g, this.formatDate(this.salessummaryEndDate))
        .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
        .replace(/{{{user_custom_company_mail_id}}}/g, `accounts@astraautoparts.com`)
        .replace(/{{{user_company}}}/g, `${this.companyName}`)
        .replace(/{{{user_phone}}}/g, this.userContact)
        .replace(/{{{user_fax}}}/g, "")
        .replace(/{{{user_address_1}}}/g, this.companyAddress)
        .replace(/{{{user_address_2}}}/g, "")
        .replace(/{{{user_city}}}/g, this.companyCity)
        .replace(/{{{user_country}}}/g, this.companyZone)
        .replace(/{{{user_web}}}/g, `${this.companyEmail}`);
      updatedEmailBody = updatedEmailBody
        .replace(/<\/?p>/g, '')
        .replace(/<br\s*\/?>/g, '\n')
        .replace(/&lt;br&gt;/g, '\n')
        .replace(/<\/?strong>/g, '')
        .replace(/&nbsp;/g, ' ');
      let updatedEmailFromName = emailFromName.replace(/{{{user_company}}}/g, this.companyName);
      let updatedEmailSubject = emailSubject
        .replace(/{{{Start_Period}}}/g, this.formatDate(this.salessummaryStartDate))
        .replace(/{{{End_Period}}}/g, this.formatDate(this.salessummaryEndDate));
      this.emailForm.patchValue({
        emailCustomerContacts: [this.emailForm.value.emailCustomerContacts],
        emailBody: updatedEmailBody,
        emailFromName: updatedEmailFromName,
        emailSubject: updatedEmailSubject,
        startDate: this.salessummaryStartDate,
        endDate: this.salessummaryEndDate,
        customerId: this.customerId,
        companyId: this.companyId,
        salestype: this.salestype,
        paidStatus: this.paidStatus,
        salesTotal: this.salesTotalpaid,
        isLPOChecked: this.isLPOChecked,
        isPaidDetailsChecked: this.isPaidDetailsChecked,
        pdfData: {
        }
      });
      console.log(this.emailForm.value);
      this.service.customerEmail(this.emailForm.value).subscribe(
        async (rData: any) => {
          if (rData instanceof Blob) {
            try {
              const text = await rData.text();
              rData = JSON.parse(text);
            } catch (error) {
              this.isSendMail = false;
              console.error("Error parsing Blob response:", error);
              this.appService.createToast('E-Mail Send Failed', 'warning');
              return;
            }
          }
          if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
            this.router.navigate(['/access-module/accounts/customer-statement']);
            this.appService.createToast('E-Mail Sent Successfully', 'success');
          } else {
            this.isSendMail = false;
            this.appService.createToast('E-Mail Send Failed', 'warning');
          }
        },
        (error) => {
          console.error("API Error:", error);
          this.isSendMail = false;
          this.appService.createToast('E-Mail Send Failed', 'warning');
        }
      );
    } else {
      this.isSendMail = false;
      this.appService.createToast('Enter Required Fields', 'error');
      this.logFormValidationErrors(this.emailForm);
    }
  }

  discardEmail() {
    this.router.navigate(['/access-module/accounts/customer-statement']);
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
