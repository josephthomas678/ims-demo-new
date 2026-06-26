import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({ selector: 'app-item-settings-type', templateUrl: './itemsettingstype.component.html', styleUrls: ['./itemsettingstype.component.css'] })

export class ItemsettingstypeComponent implements OnInit {

    @Input() compList: any[] = [];
    @ViewChild('TypeModal') TypeModal !: ModalComponent;
    search: string = '';
    typeParams !: FormGroup;
    is_btn_active: boolean = false;
    isSubmitForm = false;
    is_edit: boolean = false;
    typeList: any[] = [];
    itemsLoad: boolean = true;

    cols: any[] = [
        {
            field: 'itemTypeName',
            title: 'Type Name'
        }, {
            field: 'itemTypeCode',
            title: 'Type Code'
        }, {
            field: 'itemTypeDescription',
            title: 'Description'
        }, {
            field: 'itemTypeCompany',
            title: 'Company'
        }, {
            field: 'action',
            title: 'Action',
            sort: false,
            headerClass: 'justify-center'
        },
    ];

    constructor(public fb: FormBuilder, private service: PostAuthService, public appService: AppService) {
        this.reset_form();
    }

    ngOnInit() { this.getAllTypeList(); }

    getAllTypeList() {
        this.service.type_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.typeList = rData.data;
                this.itemsLoad = false;
            }
        });
    }

    reset_form() {
        this.isSubmitForm = false;
        this.typeParams = this.fb.group({
            itemTypeName: [
                '',
                [
                    Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')
                ]
            ],
            itemTypeCode: [
                '',
                [
                    Validators.required, Validators.minLength(3), Validators.maxLength(5), Validators.pattern('[a-zA-Z0-9._/ -]+$')
                ]
            ],
            itemTypeDescription: [
                '',
                [
                    Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')
                ]
            ],
            itemTypeCompanyId: ['', Validators.required]
        });
    }

    toggleTypeModal() {
        this.reset_form();
        this.is_edit = false;
        this.TypeModal.open();
    }

    toggleTypeEditModal(typeDetails: any) {
        this.reset_form();
        this.is_edit = true;
        const companyId = typeDetails.itemTypeCompany ? typeDetails.itemTypeCompany.companyId : '';
        this.typeParams.patchValue({
            'itemTypeName': typeDetails.itemTypeName,
            'itemTypeCode': typeDetails.itemTypeCode,
            'itemTypeDescription': typeDetails.itemTypeDescription,
            'itemTypeId': typeDetails.itemTypeId,
            'itemTypeCompanyId': companyId
        })
        this.typeParams.addControl('itemTypeId', this.fb.control(typeDetails.itemTypeId, [Validators.required]));
        this.TypeModal.open()
    }

    editType() {
        const selectedcompanyId = this.typeParams.get('itemTypeCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.typeParams.patchValue({ itemTypeCompanyId: selectedCompany.companyId });
        this.isSubmitForm = true;
        if (this.typeParams.valid) {
            this.is_btn_active = true
            this.service.type_updation(this.typeParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Type Updated Successfully!!')
                    this.getAllTypeList();
                    this.TypeModal.close();
                    this.is_btn_active = false;
                    this.reset_form();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Type code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    createType() {
        this.isSubmitForm = true;
        const selectedcompanyId = this.typeParams.get('itemTypeCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.typeParams.patchValue({ itemTypeCompanyId: selectedCompany.companyId });
        if (this.typeParams.valid) {
            this.is_btn_active = true
            this.service.type_creation(this.typeParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Type Created Successfully!!')
                    this.getAllTypeList();
                    this.TypeModal.close();
                    this.is_btn_active = false;
                    this.reset_form();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Type code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    deleteType(typeDetails: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Delete Type ?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'DELETE',
            cancelButtonText: 'CANCEL',
            reverseButtons: true,
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup', // Specify classes for specific elements
            }
        }).then((result) => {
            if (result.value) {
                Swal.fire({
                    title: 'Deleted!', text: 'Type has been deleted.', icon: 'success', customClass: {
                        popup: 'sweet-alert-popup', // Specify classes for specific elements
                    }
                });
            }
        });
    }

    set_type_code() {
        let typeCode = '';
        this.typeParams.value['itemTypeName'].length < 3 ? typeCode = (this.typeParams.value['itemTypeName'].slice(0, 2)).toUpperCase() : typeCode = (this.typeParams.value['itemTypeName'].slice(0, 3)).toUpperCase();
        if (!this.typeParams.value['itemTypeName']) {
            this.typeParams.patchValue({ 'itemTypeCode': '' });
            return;
        }
        this.typeParams.patchValue({
            'itemTypeCode': typeCode.toUpperCase()
        });
    }
}
