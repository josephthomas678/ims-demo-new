import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';

@Component({
    selector: 'app-branchtransfer-request-list',
    templateUrl: './branchtransfer-request-list.component.html',
    styleUrls: ['./branchtransfer-request-list.component.css'],
})

export class BranchtransferRequestListComponent implements OnInit {

    @ViewChild('BranchTransferModal') BranchTransferModal!: ModalComponent;
    adminTab: string = 'bt_tab1';
    subTab: string = 'pending';
    companyList: any[] = [];
    branchList: any[] = [];
    branchRequestList: any[] = [];
    viewBranchRequestList: any[] = [];
    selectedRequestList: any[] = [];
    companyId: any;
    bTransferId: any;
    branchTransferNo: any;
    itemsLoad: boolean = true;
    branchRequest: boolean = false;
    search = '';
    branchId: any = '0';
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    pageSize = 20;
    currentPage = 0;
    totalPages = 0;

    filterParams = {
        companyId: '',
        branchId: '',
        type: 0,
        page: 0,
        size: 10,
        transferNumber: '',
    };

    cols: any[] = [
        { field: 'bTransferNumber', title: 'Transfer Number' },
        { field: 'customerName', title: 'Customer' },
        { field: 'requestedDate', title: 'Requested Date' },
        { field: 'requestedBy', title: 'Requested By' },
        { field: 'fromBranchName', title: 'Request From' },
        { field: 'bTransferStatus', title: 'Status', template: 'bTransferStatus', headerClass: 'justify-start' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    branchRequestCols: any[] = [
        { field: 'bPartNumber', title: 'Part Number' },
        { field: 'bPartName', title: 'Part Name' },
        { field: 'bBrand', title: 'Brand' },
        { field: 'bType', title: 'Type' },
        { field: 'bRequstedQty', title: 'Rqsted Qty' },
        { field: 'bStockinHandQty', title: 'Stock In Hand Qty' },
        { field: 'bNoofQty', title: 'No of Qty' },
    ];

    constructor(
        private router: Router,
        public fb: FormBuilder,
        private service: PostAuthService
    ) {
        const today = new Date();
        const sevenDaysEarlier = new Date();
        sevenDaysEarlier.setDate(today.getDate());
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        const userRoleData = localStorage.getItem('userRole') || '';
        const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
        this.userRoleLevel = userRole.roleLevelFlag || null;
        // this.getAllCompanyList();
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filterParams.companyId = this.selectedCompanyId;
            this.filterParams.branchId = this.selectedBranchId;
            this.onCompanyChange(this.selectedCompanyId, 0);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.filterParams.companyId = this.selectedCompanyId;
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.onCompanyChange(this.selectedCompanyId, 0);
        }
    }

    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }

    ngOnInit(): void {
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        this.changeTab(this.adminTab);
    }

    onPageSizeChange() {
        this.currentPage = 0;
        this.filterParams.size = this.pageSize;
        this.getoutgoingTransferRequestsByBranchId();
    }

    getAllCompanyList() {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                this.companyId = rData.data[0].companyId;
                if (this.userRoleLevel != 5) {
                    this.filterParams.companyId = rData.data[0].companyId;
                    this.onCompanyChange(this.companyId, 0);
                }
            }
        });
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    changeTab(tabName: any) {
        this.adminTab = tabName;
        this.currentPage = 0;
        this.filterParams.page = 0;
        if (tabName == 'bt_tab1') {
            this.filterParams.type = 0;
            this.subTab = 'pending';
            this.getoutgoingTransferRequestsByBranchId();
        } else {
            this.subTab = 'incomepending';
            this.filterParams.type = 1;
            this.getIncomingTransferRequestsByBranchId();
        }
    }

    onCompanyChange($event: any, type: any) {
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                if (this.userRoleLevel != 5) {
                    this.filterParams.branchId = rData.data[0].branchId;
                }
                this.branchList = rData.data.map((item: any) => {
                    return {
                        ...item,
                        branchNameView: this.toUpperCase(item.branchName),
                    };
                });
            }
            type == 0 ? this.getIncomingTransferRequestsByBranchId() : this.getoutgoingTransferRequestsByBranchId();
        });
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    formatDatewithTime(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 → 12
        const formattedTime = `${hours}:${minutes}:${seconds} ${ampm}`;
        return `${day}-${month}-${year} ${formattedTime}`;
    }

    getIncomingTransferRequestsByBranchId() {
        // this.filterParams.type = 0;
        this.branchRequest = true;
        this.branchRequestList = [];
        if (this.filterParams.companyId) {
            this.service.branchTransfer_Request_list(this.filterParams).subscribe((rData: any) => {
                if (rData.statusCode == 200 && rData.status === 'Success') {
                    this.branchRequest = false;
                    this.currentPage = rData.data.number;
                    this.totalPages = rData.data.totalPages;
                    this.branchRequestList = rData.data.content.map((brequest: any) => {
                        return {
                            ...brequest,
                            customerName:
                                brequest.bTransferCustomer ? (brequest.bTransferCustomer.customerType == 2
                                    ? this.toCamelCase(brequest.bTransferCustomer.customerContactName)
                                    : this.toCamelCase(brequest.bTransferCustomer.customerCompanyName)) : "",
                            requestedDate: this.formatDatewithTime(brequest.bTransferCreatedOn),
                            assignedDate: brequest.bTransferAssignedOn ? this.formatDatewithTime(brequest.bTransferAssignedOn) : "-",
                            received: brequest.bTransferReceivedOn ? this.formatDatewithTime(brequest.bTransferReceivedOn) : "-",
                            requestedBy: brequest.bTransferRequestedBy ? this.toUpperCase(brequest.bTransferRequestedBy?.userName) : "-",
                            assigneeName: brequest.asigneeName ? this.toUpperCase(brequest.asigneeName) : "-",
                        };
                    });
                }
            });
        }
        this.itemsLoad = false;
    }

    getoutgoingTransferRequestsByBranchId() {
        this.branchRequest = true;
        this.branchRequestList = [];
        if (this.filterParams.companyId) {
            this.service.branchTransfer_Request_list(this.filterParams).subscribe((rData: any) => {
                if (rData.statusCode == 200 && rData.status === 'Success') {
                    this.branchRequest = false;
                    this.currentPage = rData.data.number;
                    this.totalPages = rData.data.totalPages;
                    this.branchRequestList = rData.data.content.map((brequest: any) => {
                        return {
                            ...brequest,
                            customerName:
                                brequest.bTransferCustomer ? (brequest.bTransferCustomer.customerType == 2
                                    ? this.toCamelCase(brequest.bTransferCustomer.customerContactName)
                                    : this.toCamelCase(brequest.bTransferCustomer.customerCompanyName)) : "",
                            requestedDate: this.formatDate(brequest.bTransferCreatedOn),
                            requestedBy: brequest.bTransferRequestedBy ? this.toUpperCase(brequest.bTransferRequestedBy?.userName) : "-",
                            checked: false,
                            assignedDate: brequest.bTransferAssignedOn ? this.formatDatewithTime(brequest.bTransferAssignedOn) : "-",
                            received: brequest.bTransferReceivedOn ? this.formatDatewithTime(brequest.bTransferReceivedOn) : "-",
                            assigneeName: brequest.asigneeName ? this.toUpperCase(brequest.asigneeName) : "-",
                        };
                    });
                }
            });
        }
        this.itemsLoad = false;
    }

    getIncomingTransferRequestsHistoryByBranchId() {
        this.branchRequest = true;
        this.branchRequestList = [];
        if (this.filterParams.companyId) {
            this.service.branchTransfer_history_list(this.filterParams).subscribe((rData: any) => {
                if (rData.statusCode == 200 && rData.status === 'Success') {
                    this.branchRequest = false;
                    this.currentPage = rData.data.number;
                    this.totalPages = rData.data.totalPages;
                    this.branchRequestList = rData.data.content.map((brequest: any) => {
                        return {
                            ...brequest,
                            customerName:
                                brequest.bTransferCustomer ? (brequest.bTransferCustomer.customerType == 2
                                    ? this.toCamelCase(brequest.bTransferCustomer.customerContactName)
                                    : this.toCamelCase(brequest.bTransferCustomer.customerCompanyName)) : "",
                            requestedDate: this.formatDate(brequest.bTransferCreatedOn),
                            requestedBy: brequest.bTransferRequestedBy ? this.toUpperCase(brequest.bTransferRequestedBy.userName) : "-",
                        };
                    });
                }
            });
        }
        this.itemsLoad = false;
    }

    viewTranferDetails(value: any) {
        const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(value.bTransferId), environment.secret_key).toString();
        // if (value.bTransferStatus == 0) {
        this.router.navigate(['/access-module/branch-transfer/branch-request-view'], { queryParams: { bTransferId: encryptedSalesInvoiceId } });
        // } else {
        //     this.router.navigate(['/access-module/branch-transfer/branch-request-receive'], { queryParams: { bTransferId: encryptedSalesInvoiceId } });
        // }
    }

    viewTranferDetailsForReceive(value: any) {
        const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(value.bTransferId), environment.secret_key).toString();
        this.router.navigate(['/access-module/branch-transfer/branch-request-receive'], { queryParams: { bTransferId: encryptedSalesInvoiceId } });
    }

    createBranchTransfer() {
        this.router.navigate(['/access-module/branch-transfer/branch-transfer']);
    }

    initializeBranchTransfer() {
        this.router.navigate(['/access-module/branch-transfer/initiate-transfer']);
    }

    togglepicklist(id: any) {
        const transferId = id;
        this.service.branchTransfer_Request_DetailsbyId({ transferId: transferId }).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.bTransferId = rData.data.bTransferId;
                this.branchTransferNo = rData.data.bTransferNumber
                this.viewBranchRequestList = rData.data.branchItems.map((branchItems: any) => ({
                    bPartNumber: branchItems.bItemmaster?.itemMaster?.itemasterNumber || '',
                    bPartName: branchItems.bItemmaster?.itemMaster?.itemasterName || '',
                    bBrand: branchItems.bItemmaster?.itemMaster?.itemasterBrandId?.brandName || '',
                    bType: branchItems.bItemmaster?.itemMaster?.itemAttribute[0]?.itemattributeValueId?.attributevalueContent || '',
                    bRequstedQty: branchItems.bItemrequestedquantity || '',
                    bStockinHandQty: branchItems.bStockinHandQty || '0',
                    bNoofQty: branchItems.bItemtransferedquantity || '0',
                }));
            }
        });
        this.BranchTransferModal.open();
    }

    printPickList(): void {
        const printSettings = {
            companyId: this.filterParams.companyId,
            orderId: this.bTransferId,
        };
        this.service.branchTransferListPrint(printSettings).subscribe((response: any) => {
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = this.branchTransferNo
                ? `Branch-Transfer-${this.branchTransferNo.toUpperCase()}.pdf`
                : `Branch-Transfer-${this.branchTransferNo.toUpperCase()}.pdf`;
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
            }
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        });
    };

    changeSubTab(subTabName: string) {
        this.subTab = subTabName;
        this.currentPage = 0;
        this.filterParams.page = 0;
        if (subTabName == 'history' || subTabName == 'incomehistory') {
            if (subTabName == 'history') {
                this.filterParams.type = 0;
            } else {
                this.filterParams.type = 1;
            }
            this.getIncomingTransferRequestsHistoryByBranchId();
        } else {
            if (subTabName == 'pending') {
                this.filterParams.type = 0;
            } else {
                this.filterParams.type = 1;
            }
            this.getIncomingTransferRequestsByBranchId();
        }
    }

    checkboxClick(event: any, item: any) {
        const checked = event.target.checked
        if (checked) {
            this.selectedRequestList.push(item);
        } else {
            const index = this.selectedRequestList.findIndex((eachItem: { bTransferId: any }) => eachItem.bTransferId === item.bTransferId);
            if (index !== -1) {
                this.selectedRequestList.slice(index);
            }
        }
    }

    onSearchOutgoing() {
        this.filterParams.page = 0;
        this.currentPage = 0;
        if (this.subTab === 'pending') {
            this.getoutgoingTransferRequestsByBranchId();
        } else if (this.subTab === 'history') {
            this.getIncomingTransferRequestsHistoryByBranchId();
        }
    }

    onSearchIncoming() {
        this.filterParams.page = 0;
        this.currentPage = 0;
        if (this.subTab === 'incomepending') {
            this.getIncomingTransferRequestsByBranchId();
        } else if (this.subTab === 'incomehistory' || this.subTab === 'history') {
            this.getIncomingTransferRequestsHistoryByBranchId();
        }
    }

    changePageOutgoing(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.filterParams.page = page;
            if (this.subTab === 'pending') {
                this.getoutgoingTransferRequestsByBranchId();
            } else if (this.subTab === 'history') {
                this.getIncomingTransferRequestsHistoryByBranchId();
            }
        }
    }

    changePageIncoming(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.filterParams.page = page;
            if (this.subTab === 'incomepending') {
                this.getIncomingTransferRequestsByBranchId();
            } else if (this.subTab === 'incomehistory' || this.subTab === 'history') {
                this.getIncomingTransferRequestsHistoryByBranchId();
            }
        }
    }
}
