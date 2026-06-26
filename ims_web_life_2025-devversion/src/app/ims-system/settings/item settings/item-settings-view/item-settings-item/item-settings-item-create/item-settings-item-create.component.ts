import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-settings-item-create',
  templateUrl: './item-settings-item-create.component.html',
  styleUrls: ['./item-settings-item-create.component.css']
})
export class ItemSettingsItemCreateComponent implements OnInit {

  @ViewChild('attributevalueContentInput') attributevalueContentInput!: ElementRef;
  createCustomFieldParams!: FormGroup;
  searchOption: string = '';
  isSubmitForm = false;
  compList: any[] = [];
  itemImageUrl: string | ArrayBuffer | null = "/assets/images/def_item_image.jpg";
  is_btn_active: boolean = false;

  optioncols: any[] = [
    { field: 'attributevalueContent', title: 'Option Name' },
    { field: 'attributevalueCode', title: 'Option Code' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService,
    private router: Router
  ) {
    this.createCustomFieldParams = this.fb.group({
      attributeType: ['', [Validators.required]],
      attributevalueContent: [''],
      attributevalueCode: [''],
      inputFormat: [''],
      attributeName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      attributePlaceholder: [''],
      attributeIsmandatory: ['0'],
      attributeIstransactional: ['0'],
      attributeCompanyName: ['', Validators.required],
      attributeCompany: [Object],
      attributeDefaultLockFlag: [false],
      attributeIsdefined: [false],
      attributeStatus: [false],
      attributeInputFormat: ["0"],
      attributeValueItems: this.fb.array([]),
      previewValue: [''],
      showTransactions: ['0'],
      showSales: [true],
      showPurchases: [true],
    });
    this.createCustomFieldParams.get('attributeInputFormat')?.valueChanges.subscribe(value => {
      this.createCustomFieldParams.controls['previewValue'].setValue('');
    });
  }

  get inputType(): string {
    return this.createCustomFieldParams.controls['attributeInputFormat'].value === '1' ? 'number' : 'text';
  }

  ngOnInit(): void {
    this.getAllCompanyList();
  }

  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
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
    this.createCustomFieldParams.patchValue({ attributeCompany: selectedCompany });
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

  get attributeValueItems(): FormArray {
    return this.createCustomFieldParams.get('attributeValueItems') as FormArray;
  }

  get validAttributeValueItems() {
    return this.attributeValueItems.controls.filter(control => {
      const value = control.value;
      return value.attributevalueCode && value.attributevalueContent &&
        value.attributevalueCode.trim() !== '' && value.attributevalueContent.trim() !== '';
    });
  }

  capitalize(firstLetter: string): string {
    return firstLetter.charAt(0).toUpperCase() + firstLetter.slice(1);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  saveOption() {
    const content = this.createCustomFieldParams.get('attributevalueContent')?.value;
    const code = this.createCustomFieldParams.get('attributevalueCode')?.value;
    const optionList = this.getExistingOptionCodes();
    if (content) {
      if (optionList.includes(code.toUpperCase())) {
        this.appService.createToast('Option code is already taken', 'warning');
        return;
      }
      const attributeValueItems = this.createCustomFieldParams.get('attributeValueItems') as FormArray;
      attributeValueItems.push(
        this.fb.group({
          attributevalueContent: [this.capitalize(content)],
          attributevalueCode: [this.toUpperCase(code)]
        })
      );
      this.createCustomFieldParams.get('attributevalueContent')?.reset();
      this.createCustomFieldParams.get('attributevalueCode')?.reset();
      setTimeout(() => {
        if (this.attributevalueContentInput) {
          this.attributevalueContentInput.nativeElement.focus();
        }
      });
    } else {
      this.appService.createToast('Please fill  Option Name ', 'warning');
    }
  }

  getExistingOptionCodes(): string[] {
    const attributeValueItems = this.createCustomFieldParams.get('attributeValueItems') as FormArray;
    return attributeValueItems.controls.map(control => control.get('attributevalueCode')?.value.toUpperCase());
  }

  onSelectionChange() {
    this.attributeValueItems.clear();
  }

  deleteOption(value: any) {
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
      if (result.isConfirmed) {
        if (value) {
          const index = this.attributeValueItems.value.findIndex((item: any) => item.attributevalueCode === value.attributevalueCode);
          this.attributeValueItems.removeAt(index);
          this.appService.createToast('Option deleted.', 'success');
        }
      }
    });
  }

  createCustomField() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    if (this.createCustomFieldParams.valid) {
      if (this.createCustomFieldParams.value.attributeIsmandatory == "0") {
        this.createCustomFieldParams.patchValue({ attributeIsmandatory: false });
      } else {
        this.createCustomFieldParams.patchValue({ attributeIsmandatory: true });
      }
      if (this.createCustomFieldParams.value.showTransactions == 1) {
        if (this.createCustomFieldParams.value.showSales && this.createCustomFieldParams.value.showPurchases) {
          this.createCustomFieldParams.patchValue({ attributeIstransactional: 3 });
        } else if (this.createCustomFieldParams.value.showSales && !this.createCustomFieldParams.value.showPurchases) {
          this.createCustomFieldParams.patchValue({ attributeIstransactional: 2 });
        } else if (!this.createCustomFieldParams.value.showSales && this.createCustomFieldParams.value.showPurchases) {
          this.createCustomFieldParams.patchValue({ attributeIstransactional: 1 });
        }
      }
      this.service.attribute_creation(this.createCustomFieldParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.router.navigate(['/access-module/settings/item-settings']);
          this.appService.createToast('Attribute Created Successfully', 'success');
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.is_btn_active = false;
      console.error('Form is invalid. Please check the form fields.');
    }
  }


  onDiscard() {
    if (this.createCustomFieldParams.dirty) {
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
