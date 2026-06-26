import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { environment } from 'src/environments/environment';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-item-settings-item-list',
  templateUrl: './item-settings-item-list.component.html',
  styleUrls: ['./item-settings-item-list.component.css']
})
export class ItemSettingsItemListComponent implements OnInit {

  @Input() compList: any[] = [];
  tab: string = 'first';
  @ViewChild('viewModal') viewModal !: ModalComponent;
  customEditParams !: FormGroup;
  itemsLoad: boolean = true;
  customFieldList = [];
  search: string = '';

  cols: any[] = [
    { field: 'attributeName', title: 'Field Name' },
    { field: 'attributeType', title: 'Data Type' },
    { field: 'attributeIsmandatory', title: 'Mandatory' },
    { field: 'attributeStatus', title: 'Status', sort: false, },
    { field: 'attributeDefaultLockFlag', title: 'Secured', sort: false, headerClass: 'justify-center' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    public appService: AppService, private service: PostAuthService
  ) {

  }

  ngOnInit(): void {
    this.getAttributeList();
  }

  getAttributeList() {
    this.service.get_attribute_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.customFieldList = rData.data.map((attr: {
          attributeName: any;
          attributeType: any;
          attributeIsmandatory: any;
          attributeDefaultLockFlag: any;
          attributeStatus: any;
        }) => ({
          ...attr,
          attributeName: attr.attributeName ? this.capitalize(attr.attributeName) : attr.attributeName,
          attributeType: attr.attributeType == '1' ? 'Text box (Single-Line)' :
            attr.attributeType == '2' ? 'Email' :
              attr.attributeType == '3' ? 'URL' :
                attr.attributeType == '4' ? 'Phone' :
                  attr.attributeType == '5' ? 'Number' :
                    attr.attributeType == '6' ? 'Decimal' :
                      attr.attributeType == '7' ? 'Amount' :
                        attr.attributeType == '8' ? 'Percetage' :
                          attr.attributeType == '9' ? 'Date' :
                            attr.attributeType == '10' ? 'Date & Time' :
                              attr.attributeType == '11' ? 'Check Box' :
                                attr.attributeType == '12' ? 'Auto Generate Number' :
                                  attr.attributeType == '13' ? 'Dropdown' :
                                    attr.attributeType == '14' ? 'Multiselect' :
                                      attr.attributeType == '15' ? 'Text box (Multi Line)' :
                                        attr.attributeType == '16' ? 'Attachment' :
                                          attr.attributeType,
          attributeIsmandatory: attr.attributeIsmandatory ? 'Yes' : 'No',
          attributeDefaultLockFlag: attr.attributeDefaultLockFlag ? 0 : 1,
          attributeStatus: attr.attributeStatus ? 0 : 1
        }));
        this.itemsLoad = false;
      }
    });
  }

  capitalize(firstLetter: string): string {
    return firstLetter.charAt(0).toUpperCase() + firstLetter.slice(1);
  }

  toggleViewModal() {
    this.viewModal.open();
  }

  updateDetails() {

  }

  deleteCustomField(item: any) {
    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure ?',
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
      this.appService.createToast('Deleted.', 'success');
    });
  }

  onToggle(event: any, attribute: any) {
    const isChecked = event.target.checked;  // This returns true or false
    console.log(isChecked);
    //const isChecked = (event.target as HTMLInputElement).checked;
    // const supplierstatusFlag = !isChecked;
    // if (supplierstatusFlag) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Change the current status?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.update_attribute_status({ "attributeId": attribute.attributeId, "attributeStatus": !isChecked }).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            if (isChecked) this.appService.createToast('Status changed to active', 'success');
            else this.appService.createToast('Status changed to inactive', 'success');
          }
        });
      } else {
        if (isChecked) event.target.checked = isChecked;
        else event.target.checked = !isChecked;
      }
    });
    // } else {
    // }
  }

  ChangeLock(status: boolean, attribute: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Change the current Lock status?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.update_attribute_Lockstatus({ "attributeId": attribute.attributeId, "attributeLockStatus": status }).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            if (status) this.appService.createToast('Attribute Lock Status changed to active', 'Locked');
            else this.appService.createToast('Attribute Lock Status changed to inactive', 'unlocked');
            location.reload();
          }
        });
      }
    });

  }
  
  navigateToCustomFieldCreate() {
    this.router.navigate(['/access-module/settings/item-settings/item-settings-item/item-settings-item-create']);
  }

  navigateToCustomFieldEdit(customId: any) {
    const encryptedId = CryptoJS.AES.encrypt(String(customId.attributeId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/item-settings/item-settings-item/item-settings-item-edit'], { queryParams: { attributeId: encryptedId } });
  }
}
