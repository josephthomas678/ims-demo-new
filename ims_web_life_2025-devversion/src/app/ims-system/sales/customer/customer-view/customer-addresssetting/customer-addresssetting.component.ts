import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-addresssetting',
  templateUrl: './customer-addresssetting.component.html',
  styleUrls: ['./customer-addresssetting.component.css']
})
export class CustomerAddresssettingComponent {
  @ViewChild('BillingAddressModal') BillingAddressModal !: ModalComponent;
  @ViewChild('ShippingAddressModal') ShippingAddressModal !: ModalComponent;
  billingAddressParams !: FormGroup;
  shippingAddressParams !: FormGroup;

  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  billingAddressList:any[]=[];
  shippingAddressList:any[]=[];

  isBillingAddressSubmitForm = false;
  isShippingAddressSubmitForm = false;
  is_btn_active: boolean = false

  is_edit: boolean = false;
  constructor(
    public fb: FormBuilder, 
    private service: PostAuthService, 
    public appService: AppService
  ) {
    this.init_form();
  }

  ngOnInit(): void {
    this.getAllCountryList();
    this. getAllBillingAddress(1);
    this. getAllShippingAddress(1);
  }

  

  init_form()
  {
    this.is_btn_active=false;
    this.isBillingAddressSubmitForm=false;
    this.billingAddressParams=this.fb.group({
      billingAddressId:[''],
      billingAddressCountry:['',[Validators.required]],
      billingAddressStateId:['',[Validators.required]],
      billingAddressCityId:['',[Validators.required]],
      billingCustomerAddress:['',[Validators.required, Validators.maxLength(100), Validators.pattern('[a-zA-Z0-9._/, -]+$')]],
    });

    this.isShippingAddressSubmitForm=false;
    this.shippingAddressParams=this.fb.group({
      shippingAddressId:[''],
      shippingAddressCountry:['',[Validators.required]],
      shippingAddressStateId:['',[Validators.required]],
      shippingAddressCityId:['',[Validators.required]],
      shippingCustomerAddress:['',[Validators.required, Validators.maxLength(100), Validators.pattern('[a-zA-Z0-9._/, -]+$')]],
    });
  }



  getAllCountryList() {
    this.service.get_all_country().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.countryList = rdata.data;
      }
    });
  }

  onCountryChange(countryId: string) {
    if (countryId) {
      this.service.get_all_state(countryId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.stateList = rdata.data;
        }
      });
    } else {
      this.stateList = [];
    }
  }


  onStateChange(stateId: string) {
    if (stateId) {
      this.service.get_all_city(stateId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.cityList = rdata.data;
        }
      });
    } else {
      this.cityList = [];
    }
  }


  onCityChange(event: any) {
    if (event) {
      this.billingAddressParams.patchValue({
        billingAddressCityId: event,
      });
    }
  }



//Billing Address
  toggleCreateBillingAddressModal() {
    this.init_form()
    this.is_edit=false;
    this.BillingAddressModal.open();
    
  }
  toggleEditBillingAddressModal() {
    this.init_form();
    this.is_edit=true;
    this.BillingAddressModal.open();
   
  }

  getAllBillingAddress(customerId:number){
    if(customerId)
    {
      // this.service.get_all_country().subscribe((rdata) => {
      //   if (rdata.status == "Success") {
      //     this.countryList = rdata.data;
      //   }
      // });
    }
    else{
      this.billingAddressList=[];
    }
    
  }

  editBillingAddress(){
    
    this.isBillingAddressSubmitForm=true;
    if(this.billingAddressParams.valid)
      {
        this.is_btn_active=true;

      }

  }

  createNewBillingAddress(){
    this.isBillingAddressSubmitForm=true;
    if(this.billingAddressParams.valid)
      {
        this.is_btn_active=true;

      }
  
  }







//Shipping Address

  toggleCreateShippingAddressModal() {
    this.init_form();
    this.is_edit=false;
    this.ShippingAddressModal.open();
    
  }
 
  toggleEditShippingAddressModal() {
    this.init_form();
    this.is_edit=true;
    this.ShippingAddressModal.open();
   
  }

  getAllShippingAddress(customerId:number){
    if(customerId)
    {
      this.service.get_all_country().subscribe((rdata) => {
        if (rdata.status == "Success") {
          this.countryList = rdata.data;
        }
      });
    }
    else{
      this.shippingAddressList=[];
    }
  }


  editShippingAddress(){
    this.isShippingAddressSubmitForm = true;
    if(this.shippingAddressParams.valid)
      {
        this.is_btn_active=true;
      }

  }

  createNewShippingAddress(){
    this.isShippingAddressSubmitForm = true;
    if(this.shippingAddressParams.valid)
    {
      this.is_btn_active=true;
    }
  
  
  }

}


