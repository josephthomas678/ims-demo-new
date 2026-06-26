import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal/modal.component';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-itemsettingscategory',
  templateUrl: './itemsettingscategory.component.html',
  styleUrls: ['./itemsettingscategory.component.css']
})

export class ItemsettingscategoryComponent implements OnInit {

  @Input() compList: any[] = [];
  @ViewChild('categoryModal') categoryModal !: ModalComponent;
  @ViewChild('editCategoryModal') editCategoryModal!: ModalComponent;
  search: string = '';
  showCategoryModal: boolean = false;
  itemCategoryParams!: FormGroup;
  itemCategoryEditParams!: FormGroup;
  isitemCategorySubmitForm = false;
  isitemCategoryEditForm = false;
  iCatList: any[] = [];
  itemsLoad: boolean = true;

  formData = {
    categoryname: '',
    categorydesc: '',
  }

  cols: any[] = [
    { field: 'categoryName', title: 'Category Name' },
    { field: 'categoryCode', title: 'Category Code' },
    { field: 'categoryDescription', title: 'Description' },
    { field: 'categoryCompany', title: 'Company' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService
  ) {
    this.itemCategoryParams = this.fb.group({
      categoryName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryCode: ['', [Validators.required, Validators.maxLength(5), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryDescription: ['', [Validators.maxLength(200), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryCompany: [Object],
      companyId: ['', [Validators.required]]
    });
    this.itemCategoryEditParams = this.fb.group({
      categoryId: ['', [Validators.required]],
      categoryName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryCode: ['', [Validators.required, Validators.maxLength(5), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryDescription: ['', [Validators.maxLength(200), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      categoryCompany: [Object],
      companyId: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.itemCategoryList();
  }

  itemCategoryList() {
    this.service.get_all_item_category().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.iCatList = rData.data;
        this.itemsLoad = false;
      } else {
        this.appService.createToast('Some Error Occurred, Contact Support', 'error');
      }
    });
  }

  set_itemCategory_code(params: boolean) {
    let catCode = '';
    if (params) {
      this.itemCategoryParams.value['categoryName'].length < 3 ? catCode = (this.itemCategoryParams.value['categoryName'].slice(0, 2)).toUpperCase() : catCode = (this.itemCategoryParams.value['categoryName'].slice(0, 3)).toUpperCase();
      if (!this.itemCategoryParams.value['categoryName']) {
        this.itemCategoryParams.patchValue({ 'categoryCode': '' });
        return;
      }
      this.itemCategoryParams.patchValue({
        'categoryCode': catCode.toUpperCase()
      });
    } else {
      this.itemCategoryEditParams.value['categoryName'].length < 3 ? catCode = (this.itemCategoryEditParams.value['categoryName'].slice(0, 2)).toUpperCase() : catCode = (this.itemCategoryEditParams.value['categoryName'].slice(0, 3)).toUpperCase();
      if (!this.itemCategoryEditParams.value['categoryName']) {
        this.itemCategoryEditParams.patchValue({ 'categoryCode': '' });
        return;
      }
      this.itemCategoryEditParams.patchValue({
        'categoryCode': catCode.toUpperCase()
      });
    }
  }

  createCategory() {
    this.showCategoryModal = !this.showCategoryModal;
  }

  toggleCategoryModal() {
    this.showCategoryModal = !this.showCategoryModal;
  }

  getItemCategoryDetailsById(category: any) {
    this.itemCategoryEditParams.patchValue({
      categoryId: category.categoryId,
      categoryName: category.categoryName,
      categoryCode: category.categoryCode,
      categoryDescription: category.categoryDescription,
      categoryCompany: category.categoryCompany,
      companyId: category.categoryCompany.companyId
    });
    this.editCategoryModal.open();
  }

  resetForm() {
    this.itemCategoryParams.reset();
    this.isitemCategorySubmitForm = false;
    this.showCategoryModal = false;
  }

  resetEditForm() {
    this.itemCategoryEditParams.reset();
    this.isitemCategoryEditForm = false;
    this.editCategoryModal.close();
  }

  createItemCategory() {
    this.isitemCategorySubmitForm = true;
    if (this.itemCategoryParams.valid) {
      const selectedcompanyId = this.itemCategoryParams.get('companyId')?.value;
      const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
      this.itemCategoryParams.patchValue({ categoryCompany: selectedCompany });
      this.service.create_item_category(this.itemCategoryParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Item Category Added Successfully', 'success');
          this.showCategoryModal = !this.showCategoryModal;
          this.itemCategoryList();
          this.resetForm();
        } else if (rData.status == 'Duplicate') {
          this.appService.createToast('Category code already exists !!', 'danger')
          //this.is_btn_active = false;
        } else {
          this.appService.createToast('Some Error Occurred, Contact Support', 'error');
        }
      });
    }
  }

  editItemCategory() {
    this.isitemCategoryEditForm = true;
    if (this.itemCategoryEditParams.valid) {
      this.service.update_item_category(this.itemCategoryEditParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.resetEditForm();
          this.itemCategoryList();
          this.appService.createToast('Item Category Updated Successfully', 'success');
        } else if (rData.status == 'Duplicate') {
          this.appService.createToast('Category code already exists !!', 'danger')
          //this.is_btn_active = false;
        } else {
          this.appService.createToast('Some Error Occurred, Contact Support', 'error');
        }
      });
    }
  }
}

