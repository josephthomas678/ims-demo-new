import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FullCalendarComponent } from '@fullcalendar/angular';
import { Store } from '@ngrx/store';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { ModalComponent } from 'angular-custom-modal';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-incentive-month-calender',
  templateUrl: './incentive-month-calender.component.html',
  styleUrls: ['./incentive-month-calender.component.css'],
  animations: [
    trigger('toggleAnimation', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
      transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
    ]),
  ],
})
export class IncentiveMonthCalenderComponent {

  calendarOptions: any;
  @ViewChild('calendar') calendar!: FullCalendarComponent;
  @ViewChild('isAddEventModal') isAddEventModal!: ModalComponent;
  isLoading = true;
  store: any;
  events: any = [];
  params!: FormGroup;
  minStartDate: any = '';
  minEndDate: any = '';
  companyList: any[] = [];
  branchList: any[] = [];
  selectedCompany: number = 0;
  selectedBranch: number = 0;
  defaultParams = {
    id: null,
    title: '',
    start: '',
    end: '',
    description: '',
    type: 'info',
    category: 1
  };

  constructor(
    public fb: FormBuilder,
    public storeData: Store<any>,
    private service: PostAuthService,
    private appService: AppService)
  {
    this.initStore();
    this.isLoading = false;
  }

  async initStore() {
    this.storeData
      .select((d: any) => d.index)
      .subscribe((d: any) => {
        const hasChangeLayout = this.store?.layout !== d?.layout;
        const hasChangeMenu = this.store?.menu !== d?.menu;
        const hasChangeSidebar = this.store?.sidebar !== d?.sidebar;
        this.store = d;
        if (hasChangeLayout || hasChangeMenu || hasChangeSidebar) {
          if (this.isLoading) {
            this.initCalendar();
            this.calendarOptions.events = [];
          } else {
            setTimeout(() => {
              this.initCalendar();
            }, 300);
          }
        }
      });
  }

  ngOnInit() {
    this.getCompanyDetails();
  }

  getCompanyDetails() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data.organisationCompanys;
        this.branchList = this.companyList[0].companyBranches;
        this.selectedCompany = this.companyList[0].companyId;
        this.selectedBranch = this.companyList[0].companyBranches[0].branchId;
        this.onBranchChange(this.selectedBranch)
      }
    });
  }

  onCompanyChange(data: any) {
    this.branchList = data.companyBranches;
  }

  onBranchChange($event: any) {
    this.getBranchHolidayList();
  }

  initCalendar() {
    this.calendarOptions = {
      plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth',
      },
      editable: true,
      dayMaxEvents: true,
      selectable: true,
      droppable: true,
      eventClick: (event: any) => {
        this.editEvent(event);
      },
      select: (event: any) => {
        this.editDate(event);
      },
    };
  }

  getBranchHolidayList() {
    this.service.getBranchHolidayList({ "selectedBranch": this.selectedBranch }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.events = [];
        rData.data.forEach((element: any) => {
          let temp = {
            id: element.incLeaveId,
            title: element.incLeaveTitle,
            start: element.incLeaveFrom + 'T00:00:01',
            end: element.incLeaveTo + 'T23:59:59',
            className: element.leaveCategory == 0 ? 'info' : element.leaveCategory == 1 ? 'success' : 'danger',
            description: element.incLeaveDescription
          }
          this.events.push(temp);
        });
        console.log(this.events)
        this.calendarOptions.events = this.events;
        this.calendar.getApi();
      } else {
        this.appService.createToast('Couldnt fetch details', 'error');
      }
    });
  }

  getMonth(dt: Date, add: number = 0) {
    let month = dt.getMonth() + 1 + add;
    const str = (month < 10 ? '0' + month : month).toString();
    return str;
  }

  initForm() {
    this.params = this.fb.group({
      id: null,
      title: ['', Validators.required],
      start: ['', Validators.required],
      end: ['', Validators.required],
      description: [''],
      type: ['info'],
      category: [1],
    });
  }

  isDateOccupied(date: string, events: any[]): boolean {
    const selected = new Date(date);
    const selectedDate = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-${String(selected.getDate()).padStart(2, '0')}`;
    return events.some(event => {
      const start = new Date(event.start);
      const end = new Date(event.end);
      const startDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
      const endDate = `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`;
      return (
        selectedDate === startDate ||
        selectedDate === endDate ||
        (selectedDate > startDate && selectedDate < endDate)
      );
    });
  }

  editEvent(data: any = null) {
    this.params = JSON.parse(JSON.stringify(this.defaultParams));
    this.isAddEventModal.open();
    this.initForm();
    if (data) {
      let obj = JSON.parse(JSON.stringify(data.event));
      const strDate = new Date(obj.start);
      const endDate = new Date(obj.end);
      this.params.setValue({
        id: obj.id ? obj.id : null,
        title: obj.title ? obj.title : null,
        start: strDate.toLocaleDateString('en-CA'),
        end: endDate.toLocaleDateString('en-CA'),
        type: obj.classNames ? obj.classNames[0] : 'info',
        description: obj.extendedProps ? obj.extendedProps.description : '',
        category: obj.classNames ? obj.classNames[0] == 'info' ? 0 : obj.classNames[0] == 'success' ? 1 : 2 : 0,
      });
      this.minStartDate = new Date();
      this.minEndDate = this.dateFormat(obj.start);
    } else {
      this.minStartDate = new Date();
      this.minEndDate = new Date();
    }
  }

  editDate(data: any) {
    console.log(data);
    const result = this.isDateOccupied(data.startStr, this.events);
    if (result) {
      this.appService.createToast('This date already has an event!', 'error');
    } else {
      let obj = {
        event: {
          start: data.startStr,
          end: data.startStr
        },
      };
      this.editEvent(obj);
    }
  }

  dateFormat(dt: any) {
    dt = new Date(dt);
    const month = dt.getMonth() + 1 < 10 ? '0' + (dt.getMonth() + 1) : dt.getMonth() + 1;
    const date = dt.getDate() < 10 ? '0' + dt.getDate() : dt.getDate();
    const hours = dt.getHours() < 10 ? '0' + dt.getHours() : dt.getHours();
    const mins = dt.getMinutes() < 10 ? '0' + dt.getMinutes() : dt.getMinutes();
    dt = dt.getFullYear() + '-' + month + '-' + date + 'T' + hours + ':' + mins;
    return dt;
  }

  startDateChange(event: any) {
    const dateStr = event.target;
    if (dateStr) {
      this.minEndDate = this.dateFormat(dateStr);
      this.params.patchValue({ end: '' });
    }
  }

  saveEvent(saveType: boolean) {
    if (!this.params.value.title) {
      return;
    }
    if (!this.params.value.start) {
      return;
    }
    if (!this.params.value.end) {
      return;
    }
    console.log(this.params.value.type);
    if (this.params.value.id && this.params.value.id > 0) {
      const updateData = {
        incLeaveId: this.params.value.id,
        incLeaveFrom: this.params.value.start,
        incLeaveTo: this.params.value.end,
        leaveCategory: this.params.value.type == 'info' ? 0 : this.params.value.type == 'success' ? 1 : 2,
        incLeaveTitle: this.params.value.title,
        incLeaveDescription: this.params.value.description,
        leaveBranch: this.branchList.find(branch => branch.branchId == this.selectedBranch),
        incLeaveDeleteFlag: saveType
      }
      this.service.updateBranchHolydays(updateData).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.getBranchHolidayList();
          this.appService.createToast('Leave Days Updated', 'success');
          this.isAddEventModal.close();
        }
      });
    } else {
      const saveData = {
        incLeaveFrom: this.params.value.start,
        incLeaveTo: this.params.value.end,
        leaveCategory: this.params.value.type == 'info' ? 0 : this.params.value.type == 'success' ? 1 : 2,
        incLeaveTitle: this.params.value.title,
        incLeaveDescription: this.params.value.description,
        leaveBranch: this.branchList.find(branch => branch.branchId == this.selectedBranch),
      }
      this.service.saveBranchHolydays(saveData).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.getBranchHolidayList();
          this.appService.createToast('Leave Days Updated', 'success');
          this.isAddEventModal.close();
        }
      });
    }
  }
}
