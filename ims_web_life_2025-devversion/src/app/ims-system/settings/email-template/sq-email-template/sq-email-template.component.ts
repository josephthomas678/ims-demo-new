import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-sq-email-template',
  templateUrl: './sq-email-template.component.html',
  styleUrls: ['./sq-email-template.component.css']
})
export class SqEmailTemplateComponent implements OnInit {

  @ViewChild('quillEditorObj', { static: false }) quillEditorObj!: any;
  salesquotationId!: number;
  isSubmitForm = false;
  emailForm!: FormGroup;
  templateId!: any;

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
      emailTempTitle: ['', [Validators.required]],
      emailTempType: [1],
      emailTempFromName: ['', [Validators.required]],
      emailTempFromEmail: [''],
      emailTempCC: [''],
      emailTempBCC: [''],
      emailTempSubject: ['', [Validators.required]],
      emailTempBody: ['', [Validators.required]],
      emailTempSourceType: ['1']
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['param']), environment.secret_key);
      this.templateId = Number(bytes.toString(CryptoJS.enc.Utf8));
    });
    if (this.templateId != 0) {
      this.getEmailDetailsById();
    }
    this.getEmailDetailsById();
  }

  getEmailDetailsById() {
    this.service.getEmailDetailsById({ "emailTempId": this.templateId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.emailForm.patchValue({
          emailTempId: rData.data.emailTempId,
          emailTempTitle: rData.data.emailTempTitle,
          emailTempType: rData.data.emailTempType,
          emailTempFromName: rData.data.emailTempFromName,
          emailTempFromEmail: rData.data.emailTempFromEmail,
          emailTempCC: rData.data.emailTempCC,
          emailTempBCC: rData.data.emailTempBCC,
          emailTempSubject: rData.data.emailTempSubject,
          emailTempBody: rData.data.emailTempBody,
        })
      }
    });
  }

  onSubmit() {
    if (this.templateId === 0) {
      this.saveEmailTemplate();
    } else {
      this.updateEmailTemplate();
    }
  }

  saveEmailTemplate() {
    this.isSubmitForm = true;
    if (this.emailForm.valid) {
      this.service.saveEmailTemplate(this.emailForm.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Email Template Save Successfully', 'success');
          this.router.navigate(['/access-module/settings/general-settings'])
        } else {

        }
      });
    } else {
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
