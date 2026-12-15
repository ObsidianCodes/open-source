import { ChangeDetectionStrategy, Component } from '@angular/core';

/** First in an `<ngx-code-mirror-panel>`. */
@Component({
  selector: 'ngx-code-mirror-panel-header',
  template: '<ng-content />',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorPanelHeader {}
