import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-itemsettingsunit',
    templateUrl: './itemsettingsunit.component.html',
    styleUrls: ['./itemsettingsunit.component.css']
})

export class ItemsettingsunitComponent implements OnInit {

    @Input() compList: any[] = [];
    @ViewChild('UnitModal') UnitModal !: ModalComponent;
    search: string = '';
    unitParams !: FormGroup;
    isSubmitForm = false;
    isupdateSubmitForm = false;
    is_btn_active: boolean = false;
    is_edit: boolean = false;
    itemsLoad: boolean = true;
    unitList: any[] = [];

    cols: any[] = [
        { field: 'unitName', title: 'Unit Name' },
        { field: 'unitCode', title: 'Unit Code' },
        { field: 'unitDescription', title: 'Description' },
        { field: 'unitCompany', title: 'Company' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        public appService: AppService) {
        this.reset_forum();
    }

    ngOnInit() {
        this.getAllunitList();
    }

    getAllunitList() {
        this.service.unit_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.unitList = rData.data;
                this.itemsLoad = false;
            }
        });
    }

    reset_forum() {
        this.isSubmitForm = false;
        this.unitParams = this.fb.group({
            unitName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            unitCode: ['', [Validators.required, Validators.maxLength(5), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            unitDescription: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            unitCompanyId: ['', [Validators.required]]
        });
    }

    toggleUnitModal() {
        this.is_edit = false;
        this.reset_forum();
        this.UnitModal.open();
    }

    toggleUnitEditModal(UnitDetails: any) {
        const companyId = UnitDetails.unitCompany ? UnitDetails.unitCompany.companyId : '';
        this.is_edit = true;
        this.reset_forum();
        this.unitParams.patchValue({
            'unitName': UnitDetails.unitName,
            'unitCode': UnitDetails.unitCode,
            'unitDescription': UnitDetails.unitDescription,
            'unitCompanyId': companyId
        })
        this.unitParams.addControl('unitID', this.fb.control(UnitDetails.unitID, [Validators.required]));
        this.UnitModal.open();
    }

    editUnit() {
        this.isSubmitForm = true;
        const selectedcompanyId = this.unitParams.get('unitCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.unitParams.patchValue({ unitCompanyId: selectedCompany.companyId })
        if (this.unitParams.valid) {
            this.is_btn_active = true;
            this.service.unit_updation(this.unitParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Unit Updated Successfully!!')
                    this.getAllunitList();
                    this.UnitModal.close();
                    this.is_btn_active = false;
                    this.reset_forum();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Unit code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    createUnit() {
        this.isSubmitForm = true;
        const selectedcompanyId = this.unitParams.get('unitCompanyId')?.value;
        const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
        this.unitParams.patchValue({ unitCompanyId: selectedCompany.companyId })
        if (this.unitParams.valid) {
            this.is_btn_active = true;
            this.service.unit_creation(this.unitParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Unit Created Successfully!!')
                    this.getAllunitList();
                    this.UnitModal.close();
                    this.is_btn_active = false;
                    this.reset_forum();
                } else if (rData.status == 'Duplicate') {
                    this.appService.createToast('Unit code already exists !!', 'danger')
                    this.is_btn_active = false;
                }
            });
        }
    }

    deleteUnit(unitDetails: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Delete Unit ?',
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
                    title: 'Deleted!', text: 'Unit has been deleted.', icon: 'success', customClass: {
                        popup: 'sweet-alert-popup',
                    }
                });
            }
        });
    }

    set_sc_code() {
        let unitCode = '';
        this.unitParams.value['unitName'].length < 3 ? unitCode = (this.unitParams.value['unitName'].slice(0, 2)).toUpperCase() : unitCode = (this.unitParams.value['unitName'].slice(0, 3)).toUpperCase();
        if (!this.unitParams.value['unitName']) {
            this.unitParams.patchValue({ 'unitCode': '' });
            return;
        }
        this.unitParams.patchValue({
            'unitCode': unitCode.toUpperCase()
        });
    }
}
