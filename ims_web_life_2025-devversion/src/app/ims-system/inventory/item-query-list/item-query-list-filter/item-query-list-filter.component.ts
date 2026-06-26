import { Component, Input, NgModule, Output,EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-item-query-list-filter',
  templateUrl: './item-query-list-filter.component.html',
  styleUrls: ['./item-query-list-filter.component.css']
})
export class ItemQueryListFilterComponent {

  showFilter:boolean=false;
  @Input() companyList: any = {};
  @Input() branchList: any = {};
  @Input() brandList: any = {};
  @Input() lockedList: any = {};
  @Input() userRoleLevel: any = {};
  @Output() handleFilterItemQuery = new EventEmitter<any>();
  itemQueryListFilterParams={
      'companyId': '',
      'branchId': '',
      'brandvalueId': '',
      'typevalueId': '',
      'unitvalueId': '',
      'partNumber': '',
      'itemName': '',
      'isWildcardSearch':false,
      'codeId':'0',
      'reset':false
  }
  constructor(private router: Router, private authService: PostAuthService){
    
  }

  onBrandSelectionChange($event: any) {
     this.itemQueryListFilterParams.brandvalueId = $event?$event:'0';
  }

  onCustomFieldValueChange(attributeId: any, value: any, index: number) {
    if (this.lockedList[index].attributeName == "Brand") {
      this.itemQueryListFilterParams.brandvalueId = value ? value : 0;
      this.getAllSpareList();
    } else if (this.lockedList[index].attributeName == "Item Type") {
      this.itemQueryListFilterParams.typevalueId = value ? value : 0;
      this.getAllSpareList();
    } else if (this.lockedList[index].attributeName == "Unit") {
      this.itemQueryListFilterParams.unitvalueId = value ? value : 0;
      this.getAllSpareList();
    } else {
      this.itemQueryListFilterParams.codeId = value ? value : 0;
      this.getAllSpareList();
    }
  }

  getAllSpareList(){
    this.handleFilterItemQuery.emit(this.itemQueryListFilterParams);
    this.showFilter=false;
  }

  reset_search(){
    this.itemQueryListFilterParams={
      'companyId': '',
      'branchId': '',
      'brandvalueId': '',
      'typevalueId': '',
      'unitvalueId': '',
      'partNumber': '',
      'itemName': '',
      'isWildcardSearch':false,
      'codeId':'0',
      'reset':true
    }
    this.getAllSpareList()
  }

}