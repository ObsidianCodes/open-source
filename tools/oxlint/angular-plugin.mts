/**
 * Oxlint JS plugin: this workspace's Angular rules.
 *
 * `angular/inject-first`: in a class Angular creates (`@Component`, `@Directive`, `@Pipe`, `@Service`,
 * `@Injectable`, `@NgModule`), fields set with `inject()` come first: before inputs, outputs and any
 * other member. Only fields: `inject()` in a constructor or a function isn't checked.
 */

interface Node {
  readonly type: string;
  readonly [key: string]: unknown;
}
interface Context {
  report(report: { node: Node; messageId: string; data?: Record<string, string> }): void;
}

const ANGULAR_DECORATORS = new Set([
  'Component',
  'Directive',
  'Pipe',
  'Service',
  'Injectable',
  'NgModule',
]);

/** `@Component({...})` or `@Injectable()`: the decorator's name. */
function decoratorName(decorator: Node): string | undefined {
  let expression = decorator['expression'] as Node;
  if (expression.type === 'CallExpression') expression = expression['callee'] as Node;
  return expression.type === 'Identifier' ? (expression['name'] as string) : undefined;
}

function isAngularClass(node: Node): boolean {
  const decorators = (node['decorators'] as Node[] | undefined) ?? [];
  return decorators.some((decorator) => ANGULAR_DECORATORS.has(decoratorName(decorator) ?? ''));
}

/**
 * Whether the value starts from `inject(...)`: `inject(A)`, `inject<A>(A)`, `inject(A).b`,
 * `inject(A).b()`, `inject(A) as B`, `inject(A)!`.
 */
function isInject(value: Node | null | undefined): boolean {
  let node = value;
  while (node) {
    switch (node.type) {
      case 'TSAsExpression':
      case 'TSNonNullExpression':
      case 'TSSatisfiesExpression':
      case 'ChainExpression':
        node = node['expression'] as Node;
        break;
      case 'MemberExpression':
        node = node['object'] as Node;
        break;
      case 'CallExpression': {
        const callee = node['callee'] as Node;
        if (callee.type === 'Identifier') return callee['name'] === 'inject';
        node = callee;
        break;
      }
      default:
        return false;
    }
  }
  return false;
}

function memberName(member: Node): string {
  const key = member['key'] as Node | undefined;
  if (member.type === 'MethodDefinition' && member['kind'] === 'constructor')
    return 'the constructor';
  if (key?.type === 'Identifier' || key?.type === 'PrivateIdentifier')
    return `\`${key.type === 'PrivateIdentifier' ? '#' : ''}${key['name'] as string}\``;
  return 'another member';
}

const injectFirst = {
  meta: {
    type: 'suggestion',
    docs: { description: 'In Angular classes, `inject()` fields come before every other member.' },
    messages: {
      injectFirst: '`inject()` field after {{member}}: put `inject()` fields first.',
    },
    schema: [],
  },
  create(context: Context) {
    return {
      ClassBody(body: Node) {
        if (!isAngularClass(body['parent'] as Node)) return;
        let firstOther: Node | undefined;
        for (const member of body['body'] as Node[]) {
          if (member['static'] === true || member.type === 'StaticBlock') continue;
          const isField =
            member.type === 'PropertyDefinition' || member.type === 'AccessorProperty';
          if (isField && isInject(member['value'] as Node | null)) {
            if (firstOther)
              context.report({
                node: member,
                messageId: 'injectFirst',
                data: { member: memberName(firstOther) },
              });
          } else {
            firstOther ??= member;
          }
        }
      },
    };
  },
};

export default {
  meta: { name: 'angular' },
  rules: { 'inject-first': injectFirst },
};
