import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { slideDownUp } from 'src/app/shared/animations';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-email-po',
  templateUrl: './email-po.component.html',
  styleUrls: ['./email-po.component.css'],
  animations: [slideDownUp],
})
export class EmailPoComponent implements OnInit {

  @ViewChild('quillEditorObj', { static: false }) quillEditorObj!: any;
  purchaseIdId!: number;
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
  vendorEmail: any;
  userName: any;
  poNumber: any;
  vendorContactList: any[] = [];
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
      emailTemplate: [[], [Validators.required]],
      emailVendorContacts: [[], [Validators.required, Validators.email]],
      emailFromName: ['', [Validators.required]],
      emailFrommail: ['', [Validators.required, Validators.email]],
      emailPassword: [''],
      emailCC: [''],
      emailBCC: ['', Validators.email],
      emailSubject: ['', [Validators.required]],
      emailBody: ['', [Validators.required]],
      pdfData: [Object],
      itemId: [''],
      isItemNumberAllowed: [false],
      isItemNameAllowed: [false],
      isBrandAllowed: [false],
      isItemTypeAllowed: [false],
      isPriceAllowed: [false],
    });
  }

  ngOnInit(): void {
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    setTimeout(() => {
    }, 1000);
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['purchaseId']), environment.secret_key);
      this.purchaseIdId = Number(bytes.toString(CryptoJS.enc.Utf8));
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
    this.getPurchaseDetailsById();
    this.getUserDetails();
    this.getAllEmailTemplateList();
  }

  getAllEmailTemplateList() {
    this.service.getAllEmailTemplate({ "emailTempSourceType": 1, "companyId": this.emailForm.value.companyId }).subscribe((rData: any) => {
      if (rData.data && rData.data.length > 0) {
        this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 1);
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

  async getPurchaseDetailsById() {
    this.service.getAllPurchaseDetailsById({ purchaseId: this.purchaseIdId }).subscribe(async (rData: any) => {
      if (rData.status === "Success") {
        this.companyId = rData.data.purchaseorderCompany.companyId;
        this.companyName = rData.data.purchaseorderCompany.companyName;
        this.companyEmail = rData.data.purchaseorderCompany.companyContactEmail;
        this.companyContact = rData.data.purchaseorderCompany.companyCountryCode + rData.data.purchaseorderCompany.companyContactNumber;
        this.companyAddress = rData.data.purchaseorderCompany.companyAddress;
        this.companyCity = rData.data.purchaseorderCompany.companyCity.cityName;
        this.companyZone = rData.data.purchaseorderCompany.companyCity.cityState.stateName;
        this.poNumber = rData.data.purchaseorderNumber;
        this.vendorEmail = rData.data.purchaseorderSupplier.supplierEmail;
        this.vendorContactList = rData.data.purchaseorderSupplier.supplierContacts;
        this.vendorEmail = rData.data.purchaseorderSupplier.supplierEmail;
        if (this.vendorEmail) {
          this.vendorContactList = [
            {
              supplierContactName: 'Main Email',
              supplierContactEmail: this.vendorEmail
            },
            ...this.vendorContactList
          ];
        }
        this.emailForm.patchValue({
          itemId: this.purchaseIdId,
          companyId: this.companyId,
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
      let emailBody = this.emailForm.get('emailBody')?.value || '';
      let emailFromName = this.emailForm.get('emailFromName')?.value || '';
      let emailSubject = this.emailForm.get('emailSubject')?.value || '';
      let updatedEmailBody = emailBody
        .replace(/{{{quote_number}}}/g, this.poNumber)
        .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
        .replace(/{{{user_custom_company_mail_id}}}/g, `purchase@germanparts.ae`)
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
      let updatedEmailSubject = emailSubject.replace(/{{{quote_number}}}/g, this.poNumber);
      this.emailForm.patchValue({
        emailBody: updatedEmailBody,
        emailFromName: updatedEmailFromName,
        emailSubject: updatedEmailSubject,
        itemId: this.purchaseIdId,
        pdfData: {
          "companyId": this.companyId,
          "orderId": this.purchaseIdId,
          "isPriceFlag": this.emailForm.value.isPriceAllowed,
          "isbrandFlag": this.emailForm.value.isBrandAllowed,
          "isitemNameFlag": this.emailForm.value.isItemNameAllowed,
          "isitemNumberFlag": this.emailForm.value.isItemNumberAllowed,
          "isitemTypeFlag": this.emailForm.value.isItemTypeAllowed,
          "printType": 1
        }
      });
      this.service.purchaseOrderEmail(this.emailForm.value).subscribe(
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
            this.router.navigate(['/access-module/purchase/purchase-list']);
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
    this.router.navigate(['/access-module/purchase/purchase-list']);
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
