import { Component, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-itemsettingsbrand',
    templateUrl: './itemsettingsbrand.component.html',
    styleUrls: ['./itemsettingsbrand.component.css']
})

export class ItemsettingsbrandComponent implements OnInit {

    @Input() compList: any[] = [];
    @ViewChild('BrandModal') BrandModal !: ModalComponent;
    search: string = '';
    brandParams !: FormGroup;
    isSubmitForm = false;
    is_btn_active: boolean = false
    is_edit: boolean = false;
    brandList: any[] = [];
    itemsLoad: boolean = true;
    cols: any[] = [
        { field: 'brandName', title: 'Brand Name' },
        { field: 'brandCode', title: 'Brand Code' },
        { field: 'brandDescription', title: 'Description' },
        { field: 'brandCompany', title: 'Company', sort: false, },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        public appService: AppService) {
        this.reset_form();
    }

    ngOnInit() {
        this.getAllBrandList();
    }

    getAllBrandList() {
        this.service.brand_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data;
                this.itemsLoad = false;
            }
        });
    }

    reset_form() {
        this.isSubmitForm = false;
        this.brandParams = this.fb.group({
            brandId: [''],
            brandName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            brandDescription: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            brandCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(5), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            brandCompanyId: ['', Validators.required],
            branddeleteFlag: [false, Validators.required],
            brandIsOEM: [false, Validators.required],
        });
    }

    toggleBrandModal() {
        this.reset_form();
        this.is_edit = false;
        this.BrandModal.open();
    }

    toggleBrandEditModal(brandDetails: any) {
        this.reset_form();
        this.is_edit = true
        const companyId = brandDetails.brandCompany ? brandDetails.brandCompany.companyId : '';
        this.brandParams.patchValue({
            'brandId': brandDetails.brandId,
            'brandName': brandDetails.brandName,
            'brandCode': brandDetails.brandCode,
            'brandDescription': brandDetails.brandDescription,
            'brandIsOEM': brandDetails.brandIsOEM,
            'brandCompanyId': companyId,
            'branddeleteFlag': brandDetails.branddeleteFlag
        })
        this.brandParams.addControl('brandId', this.fb.control(brandDetails.brandId, [Validators.required]));
        this.BrandModal.open()
    }

    editBrand() {
        this.isSubmitForm = true;
        const selectedcompanyId = this.brandParams.get('brandCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.brandParams.patchValue({ brandCompanyId: selectedCompany.companyId });
        if (this.brandParams.valid) {
            this.is_btn_active = true
            this.service.brand_updation(this.brandParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Brand Updated Successfully!!')
                    this.ngOnInit();
                    this.BrandModal.close();
                    this.is_btn_active = false;
                    this.reset_form();
                }
            });
        }
    }

    createBrand() {
        this.isSubmitForm = true;
        const selectedcompanyId = this.brandParams.get('brandCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.brandParams.patchValue({ brandCompanyId: selectedCompany.companyId });
        if (this.brandParams.valid) {
            this.is_btn_active = true;
            if (!this.is_edit) {
                this.service.brand_creation(this.brandParams.value).subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.appService.createToast('Brand Created Successfully!!')
                        this.ngOnInit();
                        this.BrandModal.close();
                        this.is_btn_active = false;
                        this.reset_form();
                    } else if (rData.status == 'Duplicate') {
                        this.appService.createToast('Brand code already exists !!', 'danger')
                        this.is_btn_active = false;
                    }
                });
            } else {
                this.service.brand_updation(this.brandParams.value).subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.appService.createToast('Brand Updates Successfully!!')
                        this.ngOnInit();
                        this.BrandModal.close();
                        this.is_btn_active = false;
                        this.reset_form();
                    } else if (rData.status == 'Duplicate') {
                        this.appService.createToast('Brand code already exists !!', 'danger')
                        this.is_btn_active = false;
                    }
                });
            }
        }
    }

    deleteBrand(brandDetails: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Delete Brand ?',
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
                this.brandParams.patchValue({
                    'brandId': brandDetails.brandId,
                    'brandName': brandDetails.brandName,
                    'brandCode': brandDetails.brandCode,
                    'brandDescription': brandDetails.brandDescription,
                    'brandIsOEM': brandDetails.brandIsOEM,
                    'brandCompanyId': brandDetails.brandCompany.companyId,
                    'branddeleteFlag': true
                })
                this.brandParams.patchValue({
                });
                this.service.brand_updation(this.brandParams.value).subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.ngOnInit();
                        Swal.fire({
                            title: 'Deleted!', text: 'Brand has been deleted.', icon: 'success', customClass: {
                                popup: 'sweet-alert-popup',
                            }
                        });
                    }
                });
            }
        });
    }

    public set_brand_code() {
        let brandCode = '';
        this.brandParams.value['brandName'].length < 3 ? brandCode = (this.brandParams.value['brandName'].slice(0, 2)).toUpperCase() : brandCode = (this.brandParams.value['brandName'].slice(0, 3)).toUpperCase();
        if (!this.brandParams.value['brandName']) {
            this.brandParams.patchValue({ 'brandCode': '' });
            return;
        }
        this.brandParams.patchValue({
            'brandCode': brandCode.toUpperCase()
        });
    }
}
