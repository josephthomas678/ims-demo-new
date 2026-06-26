import { Component, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventEmitter } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-paymentsetting',
  templateUrl: './customer-paymentsetting.component.html',
  styleUrls: ['./customer-paymentsetting.component.css']
})
export class CustomerPaymentsettingComponent implements OnInit {
  @Input() currencyList: any[] = [];
  @Output() payparams = new EventEmitter<any>();
  @ViewChild('showDetailsModal') showDetailsModal!: ModalComponent;
  detailsParams!: FormGroup;
  customerPaymentSettingsParams!: FormGroup;
  isSubmitForm = false;
  isSubmitdetailsParams = false;
  creditAllowed: string = '0';
  bankDetails: any[] = [];
  chequeDetails: any[] = [];
  docDetails: any[] = [];
  chequetableData: any[] = [];
  doctableData: any[] = [];
  paymentTermsList: any[] = [];

  constructor(public fb: FormBuilder, private service: PostAuthService) {
    this.detailsParams = this.fb.group({
      detailsChequeNumber: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
      detailsChequeAmount: ['', Validators.required],
      detailsChequeDate: ['', Validators.required],
      detailsdocument: [''],
    });
    this.customerPaymentSettingsParams = this.fb.group({
      customerPan: ['', Validators.pattern('[0-9]+')],
      customerTaxNumber: ['', [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      customerCurrency: [Object],
      customerCurrencyId: ['', Validators.required],
      customerPaymentMethod: ['', Validators.required],
      customerDiscount: ['0', Validators.pattern('[0-9]+')],
      creditAllowed: [this.creditAllowed],
      customerPaymentTermsId: ['', [Validators.required,]],
      customerPaymentTerms: [Object],
      customerCreditLimit: ['', [Validators.required,]],
      detailsParams: []
    });
    this.getPaymentTerms()
  }
  ngOnInit() {
    this.customerPaymentSettingsParams.valueChanges.subscribe(value => {
      this.emitPaymentDetails(value);
    });

  }
  emitPaymentDetails(value?: any) {
    const params = value || this.customerPaymentSettingsParams.value;
    this.payparams.emit(params);
  }
  onCurrencyChange(event: any) {

    if (event) {
      this.customerPaymentSettingsParams.patchValue({
        customerCurrencyId: event,
        customerCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
      })

    }
  }

  onPaymentTermsChange(event: any) {
    if (event) {
      this.customerPaymentSettingsParams.patchValue({
        customerPaymentTermsId: event,
        customerPaymentTerms: this.paymentTermsList.find((item: any) => item.paymentTermsId === parseInt(event))
      })

    }
  }

  toggleDetailsModal() { this.showDetailsModal.open(); }

  saveChequeDetails() {
    this.isSubmitdetailsParams = true;
    if (this.detailsParams.valid) {
      this.customerPaymentSettingsParams.patchValue({
        detailsParams: this.detailsParams.value
      })
    }
    this.ngOnInit();
    this.showDetailsModal.close();
  }

  onFileChanged(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const fileName = input.files[0].name;
      const fileUploadText = document.getElementById('file-upload-text');
      if (fileUploadText) {
        fileUploadText.textContent = fileName;

        this.detailsParams.patchValue({
          detailsdocument: input.files
        })
      }
    }
  }

  getPaymentTerms() {
    this.service.payment_term_list({ 'companyId': 1 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentTermsList = rData.data
      } else {
      }
    });
  }

}

