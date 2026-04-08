import 'reflect-metadata';
import { Entity, PrimaryKey, Property, ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { MikroORM } from '@mikro-orm/sqlite';
import { Migrator } from '@mikro-orm/migrations';

@Entity()
class User {

  @PrimaryKey()
  id!: number;

  @Property()
  name: string;

  @Property({ unique: true })
  email: string;

  constructor(name: string, email: string) {
    this.name = name;
    this.email = email;
  }

}

let orm: MikroORM;

beforeAll(async () => {
  orm = await MikroORM.init({
    dbName: ':memory:',
    entities: [User],
    metadataProvider: ReflectMetadataProvider,
    debug: ['query', 'query-params'],
    allowGlobalContext: true, // only for testing
    extensions: [Migrator],
    migrations: {
      path: 'src/migrations',
    },
  });
  await orm.schema.refresh();
});

afterAll(async () => {
  await orm.close(true);
});

test('will fail when running migrations with tinyglobby installed', async () => {
  await orm.migrator.up();
});

test('will succeed when running migrations without tinyglobby', async () => {
   const { fs: mikroFs } = await import('@mikro-orm/core/fs-utils');
    const originalGlob = mikroFs.glob.bind(mikroFs);
    mikroFs.glob = (input: string | string[], cwd?: string) => originalGlob(input, cwd ?? process.cwd());

  await orm.migrator.up();
});
