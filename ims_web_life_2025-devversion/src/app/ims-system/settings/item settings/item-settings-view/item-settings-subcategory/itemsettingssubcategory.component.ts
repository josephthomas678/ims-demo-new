import { Component, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-itemsettingssubcategory',
    templateUrl: './itemsettingssubcategory.component.html',
    styleUrls: ['./itemsettingssubcategory.component.css']
})

export class ItemsettingssubcategoryComponent implements OnInit {

    @ViewChild('SubCategoryModal') SubCategoryModal !: ModalComponent;
    search: string = '';
    showBrandModal: boolean = false;
    subcategoryParams !: FormGroup;
    isSubmitForm = false;
    is_btn_active: boolean = false;
    is_edit: boolean = false;
    itemsLoad: boolean = true;
    catgList: any = [];
    subcategoryList: any[] = [];

    cols: any[] = [
        { field: 'subCategoryName', title: 'Sub-Cateory Name' },
        { field: 'subCategoryCode', title: 'Sub-Cateory Code' },
        { field: 'categoryId', title: 'Category', },
        { field: 'subCategoryDescription', title: 'Sub-Cateory Description' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        public appService: AppService) {
        this.reset_form();
    }

    ngOnInit() {
        this.getAllsubcategoryList();
        this.getAllcategoryList();
    }

    getAllsubcategoryList() {
        this.service.subcategory_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.subcategoryList = rData.data;
                this.itemsLoad = false;
            }
        });
    }

    getAllcategoryList() {
        this.service.get_all_item_category().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.catgList = rData.data;
            }
        });
    }

    reset_form() {
        this.isSubmitForm = false;
        this.subcategoryParams = this.fb.group({
            subCategoryName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            subCategoryDescription: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            subCategoryCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(5), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            categoryId: ['', Validators.required]
        });
    }

    toggleSubCategoryModal() {
        this.is_edit = false;
        this.reset_form();
        this.SubCategoryModal.open();
    }

    toggleSubCategoryEditModal(subcategoryDetails: any) {
        const categoryId = subcategoryDetails.category ? subcategoryDetails.category.categoryId : '';
        this.is_edit = true;
        this.reset_form()
        this.subcategoryParams.patchValue({
            'subCategoryName': subcategoryDetails.subCategoryName,
            'subCategoryCode': subcategoryDetails.subCategoryCode,
            'subCategoryDescription': subcategoryDetails.subCategoryDescription,
            'categoryId': categoryId
        })
        this.subcategoryParams.addControl('subCategoryId', this.fb.control(subcategoryDetails.subCategoryId, [Validators.required]));
        this.SubCategoryModal.open()
    }

    editSubCategory() {
        this.isSubmitForm = true;
        const selectedcategoryId = this.subcategoryParams.get('categoryId')?.value;
        const selectedCategory = this.catgList.find((catg: { categoryId: any; }) => catg.categoryId === selectedcategoryId);
        this.subcategoryParams.patchValue({ categoryId: selectedCategory.categoryId });
        if (this.subcategoryParams.valid) {
            this.is_btn_active = true
            this.service.subcategory_updation(this.subcategoryParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Sub-Category Updated Successfully!!')
                    this.ngOnInit();
                    this.SubCategoryModal.close();
                    this.is_btn_active = false;
                    this.reset_form();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Sub-Category code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    createSubCategory() {
        this.isSubmitForm = true;
        const selectedcategoryId = this.subcategoryParams.get('categoryId')?.value;
        const selectedCategory = this.catgList.find((catg: { categoryId: any; }) => catg.categoryId === selectedcategoryId);
        this.subcategoryParams.patchValue({ categoryId: selectedCategory.categoryId });
        if (this.subcategoryParams.valid) {
            this.is_btn_active = true;
            this.service.subcategory_creation(this.subcategoryParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Sub-Category Created Successfully!!')
                    this.ngOnInit();
                    this.SubCategoryModal.close();
                    this.is_btn_active = false;
                    this.reset_form();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Sub-Category code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    deleteSubCategory(SubCategoryDetails: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Delete Sub-Category ?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'DELETE',
            cancelButtonText: 'CANCEL',
            reverseButtons: true,
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup', 
            }
        }).then((result) => {
            if (result.value) {
                Swal.fire({
                    title: 'Deleted!', text: 'Sub-Category has been deleted.', icon: 'success', customClass: {
                        popup: 'sweet-alert-popup',
                    }
                });
            }
        });
    }

    set_sc_code() {
        let subCategoryCode = '';
        this.subcategoryParams.value['subCategoryName'].length < 3 ? subCategoryCode = (this.subcategoryParams.value['subCategoryName'].slice(0, 2)).toUpperCase() : subCategoryCode = (this.subcategoryParams.value['subCategoryName'].slice(0, 3)).toUpperCase();
        if (!this.subcategoryParams.value['subCategoryName']) {
            this.subcategoryParams.patchValue({ 'itemTypeCode': '' });
            return;
        }
        this.subcategoryParams.patchValue({
            'subCategoryCode': subCategoryCode.toUpperCase()
        });
    }
}