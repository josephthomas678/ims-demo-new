import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-item-master-create',
  templateUrl: './item-master-create.component.html',
  styleUrls: ['./item-master-create.component.css']
})
export class ItemMasterCreateComponent implements OnInit {

  itemId!: number;
  itemMasterParams!: FormGroup;
  itemImageUrl: string | ArrayBuffer | null = "/assets/images/def_item_image.jpg";
  isSubmitForm = false;
  hasImage: boolean = false;
  isLoading: boolean = true;
  brandList: any[] = [];
  categoryList: any[] = [];
  unitList: any[] = [];
  subcategoryList: any[] = [];
  typeList: any[] = [];
  compList: any[] = [];
  is_btn_active: boolean = false;
  defaultBranchData: any;
  inventoryData: any[] = [];
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';

  constructor(
    private fb: FormBuilder,
    private authService: PostAuthService,
    public appService: AppService,
    public itemasterService: ItemMasterService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.itemMasterParams = this.fb.group({
      itemasterId: [''],
      iteminventoryId: [''],
      itemasterNumber: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemasterName: ['', [Validators.maxLength(60), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemasterBarcode: ['', [Validators.maxLength(60), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemasterBrandId: [Object],
      itemBrandId: [''],
      itemasterCategoryId: [Object,],
      itemcategoryId: [''],
      itemasterSubCategoryId: [Object],
      itemSubCategoryId: ['',],
      itemType: [Object],
      itemTypeId: [''],
      itemVariants: this.fb.array([]),
      itemasterUnitId: [Object, [Validators.required]],
      itemasterCompany: [Object, [Validators.required]],
      companyId: ['', [Validators.required]],
      itemUnitId: ['', [Validators.required]],
      itemColor: [''],
      iteminventoryMinMargin: [''],
      iteminventoryMinStock: ['1'],
      itemasterDescription: ['', [Validators.maxLength(230)]],
      iteminventoryImageUrl: [null, this.fileValidator.bind(this)],
      itemdeleteFlag: [false],
      itemInventoryDetails: [Object],
      iteminventoryImgFile: [null, this.fileValidator.bind(this)],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      let branches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      this.onCompanyChange(this.selectedCompanyId);
      this.itemMasterParams.patchValue({
        companyId: this.selectedCompanyId,
        itemasterCompany: branches[0]?.userBranchMasterId?.branchCompany
      });
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.compList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.compList = this.compList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.itemMasterParams.patchValue({ companyId: this.selectedCompanyId.toString() });
      this.onCompanyChange(this.selectedCompanyId);
    }
  }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const file = control.value;
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5 MB
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.itemImageUrl = reader.result;
        this.hasImage = true;
      };
      reader.readAsDataURL(file);
      this.itemMasterParams.patchValue({
        iteminventoryImgFile: file
      });
    }
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
    this.getAllBrandList();
    this.itemCategoryList();
    this.getAllCompanyList();
    this.getAllunitList();
    this.getAllTypeList();
    this.route.queryParams.subscribe(params => {
      this.itemId = Number(atob(atob(params['param'])));
      this.itemId != 0 ? this.getItemDetailsById() : this.addItemVariantRow();
    });
  }

  get ItemVariants(): FormArray {
    return this.itemMasterParams.get('itemVariants') as FormArray;
  }

  createItemVariantRow(): FormGroup {
    return this.fb.group({
      itemtype: ['', Validators.required],
      itembrand: ['', Validators.required],
    });
  }

  addItemVariantRow() {
    this.ItemVariants.push(this.createItemVariantRow());
  }

  removeItemVariantRow(index: number) {
    if (this.ItemVariants.length > 1) {
      this.ItemVariants.removeAt(index);
    }
  }

  getAllBrandList() {
    this.authService.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data;
      }
    });
  }

  itemCategoryList() {
    this.authService.get_all_item_category().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.categoryList = rData.data;
      }
    });
  }

  getAllunitList() {
    this.authService.unit_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.unitList = rData.data;
      }
    });
  }

  getAllCompanyList() {
    this.authService.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.compList = rData.data;
      }
    });
  }

  getAllTypeList() {
    this.authService.type_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.typeList = rData.data;
      }
    });
  }

  getItemDetailsById() {
    this.itemasterService.getItemDetails({ itemasterId: this.itemId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        rData.data.itemasterCategoryId ? this.onCategoryChange(rData.data.itemasterCategoryId.categoryId) : "";
        this.onCompanyChange(rData.data.itemasterCompany.companyId);
        this.itemMasterParams.patchValue({
          itemasterId: rData.data.itemasterId,
          iteminventoryId: rData.data.itemInventoryDetails.iteminventoryId,
          itemasterNumber: rData.data.itemasterNumber,
          itemasterName: rData.data.itemasterName,
          itemasterBarcode: rData.data.itemasterBarcode,
          itemasterDescription: rData.data.itemasterDescription,
          itemasterBrandId: rData.data.itemasterBrandId,
          itemBrandId: rData.data.itemasterBrandId ? rData.data.itemasterBrandId.brandId : 0,
          itemasterCategoryId: rData.data.itemasterCategoryId ? rData.data.itemMaster.itemasterCategoryId : null,
          itemcategoryId: rData.data.itemasterCategoryId ? rData.data.itemMaster.itemasterCategoryId.categoryId : "",
          itemasterSubCategoryId: rData.data.itemasterSubCategoryId ? rData.data.itemMaster.itemasterSubCategoryId : null,
          itemType: rData.data.iteminventoryTypeId,
          itemTypeId: rData.data.iteminventoryTypeId ? rData.data.iteminventoryTypeId.itemTypeId : 0,
          itemasterUnitId: rData.data.itemasterUnitId,
          itemUnitId: rData.data.itemasterUnitId ? rData.data.itemasterUnitId.unitID : "",
          itemasterCompany: rData.data.itemasterCompany,
          companyId: rData.data.itemasterCompany.companyId,
        });
        rData.data.itemInventoryDetails.forEach((element: { iteminventoryBrandId: { brandId: any; }; iteminventoryTypeId: { itemTypeId: any; }; }) => {
          this.ItemVariants.push(this.fb.group({
            itemtype: [element.iteminventoryBrandId.brandId],
            itembrand: [element.iteminventoryTypeId.itemTypeId]
          }));
        });
      }
    });
  }

  onDiscard(event: any) {
    if (event == 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Discard this Item Master Create?',
        text: "The changes may not be saved and redirect to item master list. Do you want to proceed?",
        showCancelButton: true,
        confirmButtonText: 'DISCARD',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        customClass: {
          popup: 'sweet-alert-popup',
        },
      }).then((result: any) => {
        if (result.value) {
          this.router.navigate(['/access-module/inventory/item-master-list-new']);
        }
      });
    } else {
      // this.router.navigate(['/access-module/purchase/purchase-list']);
    }
  }

  onCategoryChange($event: any) {
    const selectedCategory = this.categoryList.find(cat => cat.categoryId === $event);
    this.itemMasterParams.patchValue({ itemasterCategoryId: selectedCategory });
    this.subcategoryList = [];
    this.itemMasterParams.patchValue({
      itemSubCategoryId: null,
    });
    this.itemasterService.getSubcategoryByCategoryId($event).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.subcategoryList = rData.data;
        this.itemMasterParams.patchValue({
          itemSubCategoryId: this.itemMasterParams.value.itemasterSubCategoryId.subCategoryId,
        });
      } else {
        this.appService.createToast('Some Error Occurred, Contact Support', 'error');
      }
    });
  }

  onSubCategoryChange($event: any) {
    const selectedsubCategory = this.subcategoryList.find(subcat => subcat.subCategoryId === $event);
    this.itemMasterParams.patchValue({ itemasterSubCategoryId: selectedsubCategory });
  }

  onBrandChange($event: any, index: number) {
    const selectedbrand = this.brandList.find(brand => brand.brandId === $event);
    this.itemMasterParams.patchValue({ itemasterBrandId: selectedbrand });
    let inventoryDetails = [{
      iteminventoryBrandId: selectedbrand,
      iteminventoryTypeId: this.itemMasterParams.value.itemType,
      iteminventoryCost: "", itemSellingprice: "",
      iteminventoryMinMargin: this.itemMasterParams.value.iteminventoryMinMargin,
      iteminventoryMinStock: this.itemMasterParams.value.iteminventoryMinStock,
      iteminventoryDescription: this.itemMasterParams.value.itemasterDescription,
      iteminventoryImgFile: this.itemMasterParams.value.iteminventoryImgFile,
      itembranchInventoryId: this.defaultBranchData
    }]
  }

  onUnitChange($event: any) {
    const selectedunit = this.unitList.find(unit => unit.unitID === $event);
    this.itemMasterParams.patchValue({ itemasterUnitId: selectedunit });
  }

  onTypeChange($event: any) {
    const selectedType = this.typeList.find(type => type.itemTypeId === $event);
    this.itemMasterParams.patchValue({ itemType: selectedType });
  }

  onCompanyChange($event: any) {
    const selectedCompany = this.compList.find(comp => comp.companyId === $event);
    this.itemMasterParams.patchValue({ itemasterCompany: selectedCompany });
    this.authService.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.defaultBranchData = rData.data.map((branch: { branchId: any; }) => ({
          itemInventorybranchId: { branchId: branch.branchId },
          itemInventoryStockQuantity: 0,
          itemInventoryMinStock: 0,
          itemInventoryBinlocation: null,
          itemInventoryId: null
        }));
      } else {
        this.isLoading = false;
        this.appService.createToast('Branch Details Not Found', 'error');
      }
    });
  }

  createItemMaster(): void {
    this.isSubmitForm = true;
    if (this.itemMasterParams.valid) {
      // Swal.fire({
      //   icon: 'warning',
      //   title: 'Save Item?',
      //   text: "You won't be able to revert this!",
      //   showCancelButton: true,
      //   confirmButtonText: 'PROCEED',
      //   cancelButtonText: 'CANCEL',
      //   reverseButtons: true,
      //   padding: '2em',
      //   customClass: 'sweet-alerts'
      // }).then((result) => {
      //   if (result.value) {
      this.is_btn_active = true
      if (this.itemId == 0) {
        this.itemMasterParams.value.itemVariants.forEach((element: { itembrand: any; itemtype: any; }) => {
          let inData = {
            iteminventoryBrandId: this.brandList.find(brand => brand.brandId === element.itembrand),
            iteminventoryTypeId: this.typeList.find(type => type.itemTypeId === element.itemtype),
            iteminventoryCost: "",
            itemSellingprice: "",
            teminventoryMinMargin: this.itemMasterParams.value.iteminventoryMinMargin,
            iteminventoryMinStock: this.itemMasterParams.value.iteminventoryMinStock,
            iteminventoryDescription: this.itemMasterParams.value.itemasterDescription,
            itembranchInventoryId: this.defaultBranchData
          };
          this.inventoryData.push(inData)

        });
        this.itemMasterParams.patchValue({ itemInventoryDetails: this.inventoryData });
        // const formData = new FormData();
        // for (const key in this.itemMasterParams.controls) {
        //   if (this.itemMasterParams.controls.hasOwnProperty(key)) {
        //     const value = this.itemMasterParams.get(key)?.value;
        //     formData.append(key, this.itemMasterParams.get(key)?.value);
        //   }
        // }
        this.itemasterService.saveItemMaster(this.itemMasterParams.value).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('New Item added Successfully!!');
            this.router.navigate(['/access-module/inventory/item-master-list']);
          }
        });
      } else {
        this.itemMasterParams.value.itemVariants.forEach((element: { itembrand: any; itemtype: any; }) => {

          let inData = {
            iteminventoryBrandId: this.brandList.find(brand => brand.brandId === element.itembrand),
            iteminventoryTypeId: this.typeList.find(type => type.itemTypeId === element.itemtype),
            iteminventoryCost: "",
            itemSellingprice: "",
            teminventoryMinMargin: this.itemMasterParams.value.iteminventoryMinMargin,
            iteminventoryMinStock: this.itemMasterParams.value.iteminventoryMinStock,
            iteminventoryDescription: this.itemMasterParams.value.itemasterDescription,
            itembranchInventoryId: this.defaultBranchData
          };
          this.inventoryData.push(inData)

        });
        this.itemMasterParams.patchValue({ itemInventoryDetails: this.inventoryData });
        // const formData = new FormData();
        // for (const key in this.itemMasterParams.controls) {
        //   if (this.itemMasterParams.controls.hasOwnProperty(key)) {
        //     const value = this.itemMasterParams.get(key)?.value;
        //     formData.append(key, this.itemMasterParams.get(key)?.value);
        //   }
        // }
        this.itemasterService.updateItemMaster(this.itemMasterParams.value).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('Item details updated Successfully!!');
            this.router.navigate(['/access-module/inventory/item-master-list']);
          }
        });
      }
    } else {

    }
    this.is_btn_active = false;
  }
}
