import {Component,Input,OnInit,Output,ViewChild} from '@angular/core';
import {ModalComponent} from 'angular-custom-modal';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {AppService} from 'src/app/service/app.service';
import {PostAuthService} from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import { log } from 'console';

@Component({
  selector: 'app-itemsettingscolor',
  templateUrl: './itemsettingscolor.component.html',
  styleUrls: ['./itemsettingscolor.component.css']
})
export class ItemsettingscolorComponent implements OnInit {
  @Input()compList : any[] = [];
  @ViewChild('addColorModal')addColorModal !: ModalComponent;
  @ViewChild('editColorModal')editColorModal !: ModalComponent;
  search : string = '';
  showColorModal : boolean = false;
  colorParams !: FormGroup;
  colorEditParams !: FormGroup;
  iscreateSubmitForm = false;
  isupdateSubmitForm = false;
  is_btn_active:boolean=false
  colorHexaCode='#000'

  cols : any[] = [
      {
          field: 'colorName',
          title: 'Color Name'
      }, {
          field: 'colorHexaCode',
          title: 'Color Hexa Code'
      }, {
          field: 'colorDescription',
          title: 'Description'
      }, {
          field: 'colorCompany',
          title: 'Company',
          sort: false,
      },{
          field: 'action',
          title: 'Action',
          sort: false,
          headerClass: 'justify-center'
      },
  ];
  colorList : any[] = [];

  constructor(public fb : FormBuilder, private service : PostAuthService, public appService : AppService) {
      this.reset_form();
  }

  ngOnInit() {this.getAllBrandList();}

  getAllBrandList() {
      // this.service.brand_list().subscribe((rData : any) => {
      //     if (rData.status == 'Success') {
      //         this.brandList = rData.data;
      //     }
      // });
  }


  reset_form() {
      this.iscreateSubmitForm = false;
      this.colorParams = this.fb.group({
          colorName: [
              '',
              [
                  Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')
              ]
          ],
          colorDescription: [
              '',
              [
                  Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')
              ]
          ],
          colorHexaCode: [
              '',
              [
                  Validators.required, Validators.minLength(3), Validators.maxLength(5)
              ]
          ],
          colorCompanyId: ['', Validators.required]
      });

      this.isupdateSubmitForm = false;
      this.colorEditParams = this.fb.group({
          colorName: [
              '',
              [
                  Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')
              ]
          ],
          colorHexaCode: [
              '',
              [
                  Validators.required, Validators.minLength(3),Validators.maxLength(5),
              ]
          ],
          colorDescription: [
              '',
              [
                  Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')
              ]
          ],
          brandId: [
              '',
              [
                  Validators.required, Validators.minLength(1), Validators.pattern('[a-zA-Z0-9._/ -]+$')
              ]
          ],
          colorCompanyId: [
              '',
              [
                  Validators.required,
              ]
          ]
      });
  }

  toggleColorModal() {this.addColorModal.open();}

  toggleColorEditModal(colorDetails : any) {
      const companyId = colorDetails.colorCompany ? colorDetails.colorCompany.companyId : '';
      this.colorEditParams.patchValue({
          'colorName': colorDetails.colorName,
          'colorHexaCode': colorDetails.colorHexaCode,
          'colorDescription': colorDetails.colorDescription,
          'brandId': colorDetails.brandId,
          'colorCompanyId': companyId
      })
      this.editColorModal.open()
  }

  editColor() {
      this.isupdateSubmitForm = true;
      const selectedcompanyId = this.colorEditParams.get('colorCompanyId') ?. value;
      const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
      this.colorEditParams.patchValue({colorCompanyId: selectedCompany.companyId});
      if (this.colorEditParams.valid) {
          this.is_btn_active=true
          this.service.brand_updation(this.colorEditParams.value).subscribe((rData : any) => {
              if (rData.status == 'Success') {
                  this.appService.createToast('Color Updated Successfully!!')
                  this.ngOnInit();
                  this.editColorModal.close();
                  this.is_btn_active=false;
                  this.reset_form();
              }
          });
      }
  }

  createColor() {
      this.iscreateSubmitForm = true;
      const selectedcompanyId = this.colorParams.get('colorCompanyId') ?. value;
      const selectedCompany = this.compList.find(comp => comp.companyId === selectedcompanyId);
      this.colorParams.patchValue({colorCompanyId: selectedCompany.companyId});
      if (this.colorParams.valid) {
          this.is_btn_active=true;
          this.service.brand_creation(this.colorParams.value).subscribe((rData : any) => {
              if (rData.status == 'Success') {
                  this.appService.createToast('Brand Created Successfully!!')
                  this.ngOnInit();
                  this.addColorModal.close();
                  this.is_btn_active=false;
                  this.reset_form();
              }
          });
      }
  }

  deleteColor(colorDetails : any) {
      Swal.fire({
          icon: 'warning',
          title: 'Delete Color ?',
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
              Swal.fire({title: 'Deleted!', text: 'Color has been deleted.', icon: 'success', customClass: {
        popup: 'sweet-alert-popup', // Specify classes for specific elements
      }});
          }
      });
  }
  set_color_code(params : boolean,$event:any) {
      
    console.log($event.target.value);
    console.log(params);
    
      if (params == true) {
          this.colorEditParams.patchValue({
              'colorHexaCode': $event.target.value
          })
      } else {
          this.colorParams.patchValue({
              'colorHexaCode':$event.target.value
          })
      }
      this.colorHexaCode=$event.target.value;
      console.log(this.colorParams.value);
      

  }

}
