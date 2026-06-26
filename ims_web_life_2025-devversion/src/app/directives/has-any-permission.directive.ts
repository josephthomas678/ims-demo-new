// has-any-permission.directive.ts
import { Directive, Input, TemplateRef, ViewContainerRef, OnChanges, SimpleChanges } from '@angular/core';
import { AuthService } from '../service/auth.service';

@Directive({
  selector: '[appHasAnyPermission]'
})
export class HasAnyPermissionDirective implements OnChanges {
  @Input() appHasAnyPermission: { featureId: number; action: 'featureAddFlag' | 'featureEditFlag' | 'featureViewFlag' | 'featureRemoveFlag' | 'featureExportFlag' | 'featureApproveFlag'  }[] = [];

  constructor(
    private authService: AuthService,
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.updateView();
  }

  private updateView() {
    const hasAny = this.appHasAnyPermission.some(permission =>
      this.authService.hasPermission(permission.featureId, permission.action)
    );
    const userLoginLevel = this.authService.getUserLoginLevel();
    if (userLoginLevel === 1 || userLoginLevel === 2 || hasAny) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}