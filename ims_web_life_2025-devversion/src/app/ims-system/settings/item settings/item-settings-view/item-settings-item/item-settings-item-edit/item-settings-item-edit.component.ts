import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-item-settings-item-edit',
  templateUrl: './item-settings-item-edit.component.html',
  styleUrls: ['./item-settings-item-edit.component.css']
})
export class ItemSettingsItemEditComponent implements OnInit {

  @ViewChild('attributevalueContentInput') attributevalueContentInput!: ElementRef;

  customFieldId: string | undefined;
  updateCustomFieldParams!: FormGroup;
  isSubmitForm = false;
  compList: any[] = [];
  itemImageUrl: string | ArrayBuffer | null = "/assets/images/def_item_image.jpg";
  attributeId: any;
  is_btn_active: boolean = false;
  searchOption: string = '';
  optionsList: any[] = [];
  optioncols: any[] = [
    { field: 'attributevalueContent', title: 'Option Name' },
    { field: 'attributevalueCode', title: 'Option Code' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateCustomFieldParams = this.fb.group({
      attributeId: [''],
      attributeType: ['', [Validators.required]],
      attributevalueContent: [''],
      attributevalueCode: [''],
      inputFormat: [''],
      attributeName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      attributePlaceholder: [''],
      attributeIstransactional:[''],
      attributeIsmandatory: [''],
      attributeCompanyName: ['', Validators.required],
      attributeCompany: [Object],
      attributeDefaultLockFlag: [false],
      attributeIsdefined: [false],
      attributeStatus: [false],
      attributeInputFormat: ['0'],
      attributeValueItems: this.fb.array([]),
      previewValue: [''],
      showTransactions: ['0'],
      showSales: [true],
      showPurchases: [true],
    });
    this.updateCustomFieldParams.get('attributeInputFormat')?.valueChanges.subscribe(value => {
      this.updateCustomFieldParams.controls['previewValue'].setValue('');
    });
  }

  get inputType(): string {
    return this.updateCustomFieldParams.controls['attributeInputFormat'].value === '1' ? 'number' : 'text';
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['attributeId']), environment.secret_key);
      this.attributeId = bytes.toString(CryptoJS.enc.Utf8);
    });
    if (this.attributeId) {
      this.get_attribute_details();
    }
    this.getAllCompanyList();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  get_attribute_details() {
    this.service.get_attribute_details({ "attributeId": this.attributeId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.updateCustomFieldParams.patchValue({
          attributeId: rData.data.attributeId,
          attributeType: rData.data.attributeType,
          attributeName: rData.data.attributeName,
          attributePlaceholder: rData.data.attributePlaceholder,
          attributeIsmandatory: rData.data.attributeIsmandatory ? "1" : "0",
          attributeCompany: rData.data.attributeCompany,
          attributeInputFormat: rData.data.attributeInputFormat,
          attributeCompanyName: rData.data.attributeCompany.companyName,
          showTransactions:rData.data.attributeIstransactional!=0?'1':'0',
          showPurchases:rData.data.attributeIstransactional==1||rData.data.attributeIstransactional==3?true:false,
          showSales:rData.data.attributeIstransactional==2||rData.data.attributeIstransactional==3?true:false,
        });
        rData.data.attributeValueItems.forEach((item: {
          attributevaluedeleteFlag: any; attributevalueId: any; attributevalueContent: any; attributevalueCode: any;
        }) => {
          if (!item.attributevaluedeleteFlag) {
            this.attributeValueItems.push(this.fb.group({
              attributevalueId: [item.attributevalueId],
              attributevalueContent: [item.attributevalueContent],
              attributevalueCode: [item.attributevalueCode],
              attributevaluedeleteFlag: [item.attributevaluedeleteFlag]
            }));

            this.optionsList.push({
              attributevalueId: item.attributevalueId,
              attributevalueContent: item.attributevalueContent,
              attributevalueCode: item.attributevalueCode,
              attributevaluedeleteFlag: item.attributevaluedeleteFlag
            })
          }
        });
      }
    });
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.compList = rData.data;
      }
    });
  }

  onCompanyChange($event: any) {
    const selectedCompany = this.compList.find(comp => comp.companyId === $event);
    this.updateCustomFieldParams.patchValue({ attributeCompany: selectedCompany });
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.itemImageUrl = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  get validAttributeValueItems() {
    return this.attributeValueItems.controls.filter(control => {
      const value = control.value;
      return value.attributevalueCode && value.attributevalueContent &&
        value.attributevalueCode.trim() !== '' && value.attributevalueContent.trim() !== '';
    });
  }

  saveOption() {
    const content = this.updateCustomFieldParams.get('attributevalueContent')?.value;
    const code = this.updateCustomFieldParams.get('attributevalueCode')?.value;
    const optionList = this.getExistingOptionCodes();
    if (content && code) {
      if (optionList.includes(code.toUpperCase())) {
        this.appService.createToast('Option code is already taken', 'warning');
        return;
      }
      const attributeValueItems = this.updateCustomFieldParams.get('attributeValueItems') as FormArray;
      attributeValueItems.push(
        this.fb.group({
          attributevalueContent: [content],
          attributevalueCode: [code],
          attributevaluedeleteFlag: [false]
        })
      );
      this.updateCustomFieldParams.get('attributevalueContent')?.reset();
      this.updateCustomFieldParams.get('attributevalueCode')?.reset();
      setTimeout(() => {
        if (this.attributevalueContentInput) {
          this.attributevalueContentInput.nativeElement.focus();
        }
      });
    } else {
      this.appService.createToast('Please fill both Option Name and Option Code', 'warning');
    }
  }

  getExistingOptionCodes(): string[] {
    const attributeValueItems = this.updateCustomFieldParams.get('attributeValueItems') as FormArray;
    return attributeValueItems.controls.map(control => control.get('attributevalueCode')?.value.toUpperCase());
  }

  get attributeValueItems(): FormArray {
    return this.updateCustomFieldParams.get('attributeValueItems') as FormArray;
  }

  deleteOption(value: any) {
    console.log("-----value-------", value)
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'Delete',
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup', // Specify classes for specific elements
      },
    }).then((result) => {
      if (result.value) {
        const index1 = this.optionsList.findIndex((item: any) => item.attributevalueCode === value.attributevalueCode);
        this.optionsList[index1].attributevaluedeleteFlag = true;
        const index = this.attributeValueItems.value.findIndex((item: any) => item.attributevalueCode === value.attributevalueCode);
        const formGroup = this.attributeValueItems.at(index) as FormGroup;
        formGroup.patchValue({
          attributevaluedeleteFlag: true
        });
        this.attributeValueItems.removeAt(index);
        this.appService.createToast('Option deleted.', 'success');
      }
    });
  }

  updateCustomField() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    if (this.updateCustomFieldParams.valid) {
      if (this.updateCustomFieldParams.value.attributeIsmandatory == "0") {
        this.updateCustomFieldParams.patchValue({ attributeIsmandatory: false });
      } else {
        this.updateCustomFieldParams.patchValue({ attributeIsmandatory: true });
      }
      if (this.updateCustomFieldParams.value.showTransactions == 1) {
        if (this.updateCustomFieldParams.value.showSales && this.updateCustomFieldParams.value.showPurchases) {
          this.updateCustomFieldParams.patchValue({ attributeIstransactional: 3 });
        } else if (this.updateCustomFieldParams.value.showSales && !this.updateCustomFieldParams.value.showPurchases) {
          this.updateCustomFieldParams.patchValue({ attributeIstransactional: 2 });
        } else if (!this.updateCustomFieldParams.value.showSales && this.updateCustomFieldParams.value.showPurchases) {
          this.updateCustomFieldParams.patchValue({ attributeIstransactional: 1 });
        }
      }
      this.updateCustomFieldParams.patchValue({
        attributeValueItems: this.optionsList
      });
      console.log(this.updateCustomFieldParams.value);
      this.service.attribute_updation(this.updateCustomFieldParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.router.navigate(['/access-module/settings/item-settings']);
          this.appService.createToast('Attribute Updated Successfully!!')
        }
        else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.is_btn_active = false;
      console.error('Form is invalid. Please check the form fields.');
    }
  }

  onDiscard() {
    if (this.updateCustomFieldParams.dirty) {
      Swal.fire({
        icon: 'warning',
        title: 'Discard this Custom Field Create?',
        text: "The changes may not be saved and redirect to custom field list. Do you want to proceed?",
        showCancelButton: true,
        confirmButtonText: 'DISCARD',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        customClass: {
          popup: 'sweet-alert-popup', // Specify classes for specific elements
        },
      }).then((result: any) => {
        if (result.value) {
          this.router.navigate(['/access-module/settings/item-settings']);
        }
      });
    } else {
      this.router.navigate(['/access-module/settings/item-settings']);
    }
  }
}