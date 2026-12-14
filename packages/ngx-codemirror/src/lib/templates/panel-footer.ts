import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Last in an `<ngx-code-mirror-panel>`. */
@Component({
  selector: 'ngx-code-mirror-panel-footer',
  template: '<ng-content />',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorPanelFooter {}
