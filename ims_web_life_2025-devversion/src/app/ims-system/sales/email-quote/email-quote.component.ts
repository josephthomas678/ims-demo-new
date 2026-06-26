import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { slideDownUp } from 'src/app/shared/animations';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-email-quote',
  templateUrl: './email-quote.component.html',
  styleUrls: ['./email-quote.component.css'],
  animations: [slideDownUp],
})
export class EmailQuoteComponent implements OnInit {

  @ViewChild('quillEditorObj', { static: false }) quillEditorObj!: any;
  salesquotationId!: number;
  isSubmitForm = false;
  emailForm!: FormGroup;
  companyId: any;
  companyName: any;
  companyEmail: any;
  companyContact: any;
  companyAddress: any;
  companyCity: any;
  companyZone: any;
  salesMan: any;
  roleName: any;
  userContact: any;
  custEmail: any;
  userName: any;
  quoteNumber: any;
  quoteAmount: any;
  expiryDate: any;
  templateList: any[] = [];
  isSendMail: boolean = false;
  userId: any;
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
      companyId: [this.companyId, [Validators.required]],
      emailTemplate: [[]],
      emailCustomerContacts: ['', [Validators.required]],
      emailFromName: ['', [Validators.required]],
      emailFrommail: ['', [Validators.required]],
      emailPassword: [''],
      emailCC: [''],
      emailBCC: ['', Validators.email],
      emailSubject: ['', [Validators.required]],
      emailBody: ['', [Validators.required]],
      pdfData: [Object],
      itemId: [''],
      isItemNumberAllowed: [false],
      isRemoveSpecialCharaAllowed: [false],
      isItemTypeAllowed: [false],
      isBrandAllowed: [false],
    });
  }

  ngOnInit(): void {
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    setTimeout(() => {
    }, 1000);
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesquotationId']), environment.secret_key);
      this.salesquotationId = Number(bytes.toString(CryptoJS.enc.Utf8));
    });
    const today = new Date();
    today.setDate(today.getDate() + 7);
    this.expiryDate = today.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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
    this.getQuotationDetailsById();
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

  getAllEmailTemplateList() {
    this.service.getAllEmailTemplate({ "emailTempSourceType": 2, "companyId": this.emailForm.value.companyId }).subscribe((rData: any) => {
      if (rData.data && rData.data.length > 0) {
        this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 2);
        this.emailForm.controls['emailTemplate'].setValue(this.templateList[0].emailTempTitle);
        this.onTemplateChange(this.templateList[0]);
      }
    });
  }

  onTemplateChange(selectedTemplateId: any) {
    if (!selectedTemplateId) return;
    this.service.getEmailDetailsById({ emailTempId: selectedTemplateId.emailTempId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.emailForm.patchValue({
          emailFromName: rData.data.emailTempFromName,
          emailFrommail: rData.data.emailTempFromEmail,
          emailPassword: rData.data.emailTempPassword,
          emailCC: rData.data.emailTempCC,
          emailBCC: rData.data.emailTempBCC,
          emailSubject: rData.data.emailTempSubject,
          emailBody: rData.data.emailTempBody,
          pdfData: [Object],
          itemId: ['']
        });
      }
    });
  }

  getQuotationDetailsById() {
    this.service.get_quotation_details_by_id({ "salesquotationId": this.salesquotationId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.companyId = rData.data.salesquotationCompany.companyId;
        this.companyName = rData.data.salesquotationCompany.companyName;
        this.companyEmail = rData.data.salesquotationCompany.companyContactEmail;
        this.companyContact = rData.data.salesquotationCompany.companyCountryCode + rData.data.salesquotationCompany.companyContactNumber;
        this.companyAddress = rData.data.salesquotationCompany.companyAddress;
        this.companyCity = rData.data.salesquotationCompany.companyCity.cityName;
        this.companyZone = rData.data.salesquotationCompany.companyCity.cityState.stateName;
        this.quoteNumber = rData.data.salesquotationNumber;
        this.quoteAmount = (rData.data.salesquotationTotal || 0) + (rData.data.salesquotationVAT || 0) - (rData.data.salesquotationDiscount || 0),
          this.custEmail = rData.data.salesquotationCustomer.customerContactEmail;
        const selectedEmails = this.custEmail ? [this.custEmail] : [];
        this.emailForm.patchValue({
          itemId: this.salesquotationId,
          companyId: this.companyId,
          emailCustomerContacts: selectedEmails,
        });
      }
    });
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
      let emailContacts = this.emailForm.get('emailCustomerContacts')?.value;
      if (typeof emailContacts === 'string') {
        emailContacts = [emailContacts];
      }
      let emailBody = this.emailForm.get('emailBody')?.value || '';
      let updatedEmailBody = emailBody
        .replace(/{{{quote_date_expires}}}/g, this.expiryDate)
        .replace(/{{{quote_number}}}/g, this.quoteNumber)
        .replace(/{{{quote_total}}}/g, this.quoteAmount)
        .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
        .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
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
      this.emailForm.patchValue({
        emailCustomerContacts: emailContacts,
        emailBody: updatedEmailBody,
        emailFromName: this.companyName,
        emailSubject: `Quote Id: ${this.quoteNumber}`,
        itemId: this.salesquotationId,
        pdfData: {
          companyId: this.companyId,
          orderId: this.salesquotationId,
          printType: 1,
          isitemNumberFlag: this.emailForm.value.isItemNumberAllowed,
          isRemoveSpecialCharaAllowed: this.emailForm.value.isRemoveSpecialCharaAllowed,
          isitemTypeFlag: this.emailForm.value.isItemTypeAllowed,
          isbrandFlag: this.emailForm.value.isBrandAllowed,
        }
      });
      this.service.saleQuotationEmail(this.emailForm.value).subscribe(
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
            this.router.navigate(['/access-module/sales/sales-quotation-list']);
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
      this.appService.createToast('Enter Required Fields', 'error');
      this.logFormValidationErrors(this.emailForm);
    }
  }

  discardEmail() {
    this.router.navigate(['/access-module/sales/sales-quotation-list']);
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
